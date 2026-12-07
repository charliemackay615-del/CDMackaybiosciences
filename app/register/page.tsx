 "use client";
import { useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
export default function Register(){
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [msg,setMsg]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();if(!isSupabaseConfigured()){setMsg("Membership registration is not set up yet. Please try again later.");return}const s=createClient();const {error}=await s.auth.signUp({email,password,options:{data:{display_name:name}}});setMsg(error?.message||"Registration received. Check your email to confirm your account, then sign in.");}
 return <main><section className="panel stack"><h2>Create your membership</h2><p className="muted">Members receive access to the interactive learning tools and community features.</p><form onSubmit={submit}><label>Display name</label><input required maxLength={60} value={name} onChange={e=>setName(e.target.value)}/><label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/><label>Password (minimum 12 characters)</label><input type="password" minLength={12} required value={password} onChange={e=>setPassword(e.target.value)}/><button>Create account</button></form><p>{msg}</p><p>Already registered? <Link href="/login">Sign in</Link></p></section></main>
}
