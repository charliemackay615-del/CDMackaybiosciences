// Deploy with: supabase functions deploy admin-list-users
// Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as Edge Function secrets.
// The service-role key is only used after verifying the caller and admin role.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
  "Vary": "Origin",
};

function respond(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed." }, 405);

  const token = req.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return respond({ error: "Sign in to continue." }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return respond({ error: "The admin service is not configured." }, 503);

  const adminClient = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: { user }, error: authError } = await adminClient.auth.getUser(token);
  if (authError || !user) {
    console.warn("Admin account list rejected an invalid session.", authError?.code || "no-user");
    return respond({ error: "Your session is invalid. Please sign in again." }, 401);
  }

  // Use the caller's authenticated permissions for profile reads. This keeps
  // database access aligned with the project's grants and RLS policies.
  const callerClient = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: callerProfile, error: roleError } = await callerClient.from("profiles")
    .select("role").eq("id", user.id).maybeSingle();
  if (roleError) {
    console.error("Admin account role lookup failed.", roleError.code || "unknown-error");
    return respond({ error: "The account permission check failed." }, 500);
  }
  if (callerProfile?.role !== "admin") return respond({ error: "Administrator access is required." }, 403);

  const accounts: Array<{ id: string; email: string; display_name: string; role: string; created_at: string }> = [];
  const pageSize = 1000;
  for (let page = 1; ; page++) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: pageSize });
    if (error) {
      console.error("Supabase Auth admin listUsers failed.", error.code || "unknown-error");
      return respond({ error: "The account list could not be loaded." }, 502);
    }
    const authUsers = data.users;
    const ids = authUsers.map((account) => account.id);
    const { data: profiles, error: profilesError } = ids.length
      ? await callerClient.from("profiles").select("id,display_name,role").in("id", ids)
      : { data: [], error: null };
    if (profilesError) {
      console.error("Admin account profile lookup failed.", profilesError.code || "unknown-error");
      return respond({ error: "The account list could not be loaded." }, 502);
    }
    const profileMap = new Map((profiles || []).map((profile) => [profile.id, profile]));
    accounts.push(...authUsers.map((account) => {
      const profile = profileMap.get(account.id);
      return {
        id: account.id,
        email: account.email || "",
        display_name: profile?.display_name || "Member",
        role: profile?.role || "member",
        created_at: account.created_at,
      };
    }));
    if (authUsers.length < pageSize) break;
  }

  accounts.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  return respond({ users: accounts });
});
