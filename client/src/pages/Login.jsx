import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin, useGoogleOneTapLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { API_PHP } from '../config';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  // 1. KUSA/AUTOMATIC ENTRY CHECK
  useEffect(() => {
    // Kung Admin ang naka-save, dideretso sa dashboard
    if (localStorage.getItem('admin_token')) {
      navigate('/admin');
    } 
    // Kung Client ang naka-save, mananatili sa Shop
    else if (localStorage.getItem('ar_user')) {
      navigate('/'); 
    }
  }, [navigate]);

  // 2. SYNC GOOGLE USER (Para sa Clients)
  const syncUserToDatabase = async (userData) => {
    try {
      // Siguraduhing may CORS headers ang PHP file na ito
      await axios.post(`${API_PHP}/sync_google_user.php`, userData);
      localStorage.setItem('ar_user', JSON.stringify(userData));
      navigate('/'); // Balik sa Shop
    } catch (err) {
      console.error("Database Sync Error:", err);
      localStorage.setItem('ar_user', JSON.stringify(userData));
      navigate('/');
    }
  };

  // 3. GOOGLE LOGIN HANDLER (Always Client)
  const handleGoogleSuccess = (credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential);
    const userData = {
      email: decoded.email,
      name: decoded.name,
      picture: decoded.picture
    };
    syncUserToDatabase(userData);
  };

  useGoogleOneTapLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => console.log('One Tap Failed'),
  });

  // 4. MANUAL LOGIN (Admin vs Client Logic)
  const handleManualLogin = async (e) => {
    e.preventDefault();
    try {
      // Siguraduhing ang manual_login.php ay may Access-Control-Allow-Origin header
      const res = await axios.post(`${API_PHP}/manual_login.php`, { email, password });
      
      if (res.data.status === 'success') {
        // CHECK KUNG SI JOHN CARL (ADMIN) ANG NAG-LOGIN
        if (email === "johncarl@gmail.com") {
          localStorage.setItem('admin_token', res.data.token);
          alert("Admin Access Granted. Welcome, John Carl!");
          navigate('/admin'); 
        } 
        // KUNG HINDI, REGULAR CLIENT LANG SYA
        else {
          localStorage.setItem('ar_user', JSON.stringify(res.data.user));
          alert("Welcome back!");
          navigate('/'); // Stay sa Shop
        }
      } else {
        alert(res.data.message);
      }
    } catch (err) {
      // Alert kapag hindi naka-on ang Apache sa XAMPP
      alert("Connection Error! Start Apache in XAMPP.");
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center font-sans p-6 selection:bg-lime-400">
      <div className="w-full max-w-md bg-zinc-900 p-10 rounded-3xl border border-zinc-800 shadow-2xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black italic tracking-tighter text-white">AR™</h1>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 mt-2">Member Access</p>
        </div>

        <form onSubmit={handleManualLogin} className="space-y-5">
          <div>
            <label className="block text-[9px] font-black uppercase text-zinc-500 mb-2 tracking-widest">Gmail Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="yourgmail@gmail.com"
              className="w-full bg-black border border-zinc-800 p-4 text-xs font-bold text-white focus:outline-none focus:border-lime-400 transition rounded-xl" 
              required 
            />
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase text-zinc-500 mb-2 tracking-widest">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••"
              className="w-full bg-black border border-zinc-800 p-4 text-xs font-bold text-white focus:outline-none focus:border-lime-400 transition rounded-xl" 
              required 
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-white text-black py-4 text-[10px] font-black uppercase tracking-widest hover:bg-lime-400 transition-all duration-300 rounded-full"
          >
            Sign In Manually
          </button>
        </form>

        <div className="relative my-10">
          <hr className="border-zinc-800" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-zinc-900 px-4 text-[8px] text-zinc-600 font-black uppercase tracking-widest">
            Quick Access
          </span>
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => alert('Login Failed')}
            useOneTap
            theme="filled_black"
            shape="pill"
            text="continue_with"
          />
        </div>

        <p className="text-center text-[9px] text-zinc-600 uppercase font-black mt-12 tracking-tighter">
          Always Remember // Established 2026 // Taytay PH
        </p>
      </div>
    </div>
  );
}