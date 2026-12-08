 "use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {createClient,isSupabaseConfigured} from "@/lib/supabase/client";
export default function Members(){const [profile,setProfile]=useState<any>(null);const [msg,setMsg]=useState("");
 useEffect(()=>{if(!isSupabaseConfigured()){setMsg("Membership is not set up yet. The site owner needs to connect the membership service.");return}(async()=>{const s=createClient();const {data:{user}}=await s.auth.getUser();if(!user){location.href="/login";return}const {data}=await s.from("profiles").select("id,display_name,role,created_at").eq("id",user.id).single();setProfile(data)})()},[]);
 async function signout(){const s=createClient();await s.auth.signOut();location.href="/"}
 return <main><h2>Member dashboard</h2>{profile?<section className="panel"><h3>Welcome, {profile.display_name||"member"}</h3><p className="muted">Account role: {profile.role}. Member since {new Date(profile.created_at).toLocaleDateString()}.</p><p>Your membership gives you access to learning tools and member discussions.</p><div className="member-actions"><Link className="btn" href="/messages">Open private messages</Link><Link className="btn alt" href="/community">Visit the community</Link><button onClick={signout}>Sign out</button></div></section>:msg?<p className="notice">{msg}</p>:<p>Loading your account…</p>}<p>{msg}</p></main>
}
