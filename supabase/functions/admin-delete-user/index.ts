// Deploy with: supabase functions deploy admin-delete-user
// Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as Edge Function secrets.
// This function verifies the caller's JWT and checks their admin role before deleting.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return new Response("Missing authorization", { status: 401 });
  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const adminClient = createClient(url, serviceKey);
  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error: userError } = await adminClient.auth.getUser(token);
  if (userError || !user) return new Response("Unauthorised", { status: 401 });
  const { data: profile } = await adminClient.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return new Response("Forbidden", { status: 403 });
  const { user_id } = await req.json();
  if (!user_id || user_id === user.id) return new Response("Invalid target user", { status: 400 });
  const { error } = await adminClient.auth.admin.deleteUser(user_id);
  if (error) return new Response(error.message, { status: 400 });
  return Response.json({ success: true });
});