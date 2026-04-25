import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
export default function Login(){
  const [email,setEmail]=useState('admin@college.com'); const [password,setPassword]=useState('password123'); const [err,setErr]=useState(''); const nav=useNavigate();
  async function submit(e){e.preventDefault();try{const res=await api.post('/auth/login',{email,password});localStorage.setItem('token',res.data.token);localStorage.setItem('user',JSON.stringify(res.data.user));nav('/'+res.data.user.role);}catch(error){setErr(error.response?.data?.message||'Login failed')}}
  return <div className="login-page"><form className="login-card" onSubmit={submit}><h1>College Attendance</h1><p>Cloud-Based Smart Attendance Monitoring</p>{err&&<div className="alert">{err}</div>}<input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/><button className="btn">Login</button><p><b>Demo:</b> admin@college.com / password123</p></form></div>
}
