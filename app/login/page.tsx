 "use client";
import { useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
export default function Login(){
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [msg,setMsg]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();if(!isSupabaseConfigured()){setMsg("Membership sign-in is not set up yet. Please try again later.");return}const s=createClient();const {error}=await s.auth.signInWithPassword({email,password});setMsg(error?.message||"Signed in. You can now open the member area.");if(!error)location.href="/members";}
 return <main><section className="panel stack"><h2>Member sign in</h2><form onSubmit={submit}><label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/><label>Password</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/><button>Sign in</button></form><p>{msg}</p><p>New here? <Link href="/register">Create an account</Link></p></section></main>
}
