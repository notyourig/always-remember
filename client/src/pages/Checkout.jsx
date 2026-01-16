import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { API_URL, API_PHP } from '../config';

export default function Checkout() {
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', address: '', 
    barangay: '', city: '', province: '', postalCode: '', 
    phone: '', landmark: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Kunin ang cart items
    const savedCart = JSON.parse(localStorage.getItem('ar_cart')) || [];
    setCart(savedCart);

    // 2. I-check kung may existing session
    const savedUser = localStorage.getItem('ar_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    // 3. I-restore ang form data kung galing sa redirect
    const pendingData = localStorage.getItem('pending_checkout_data');
    if (pendingData) {
      setFormData(JSON.parse(pendingData));
    }
  }, []);

  const subtotal = cart.reduce((acc, item) => acc + parseFloat(item.price), 0);

  const handleLoginSuccess = (credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential);
    const userData = {
      email: decoded.email,
      name: decoded.name,
      picture: decoded.picture
    };
    
    setUser(userData);
    localStorage.setItem('ar_user', JSON.stringify(userData));
    setShowLoginPrompt(false);
    alert(`Welcome, ${decoded.name}! You can now complete your order.`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      localStorage.setItem('pending_checkout_data', JSON.stringify(formData));
      setShowLoginPrompt(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      const res = await axios.post(`${API_PHP}/place_order.php`, {
        ...formData,
        email: user.email, 
        items: cart,
        total: subtotal,
        user_id: user.email
      });

      if (res.data.status === 'success') {
        alert("Order Successful! J&T will deliver your AR items soon.");
        localStorage.removeItem('ar_cart');
        localStorage.removeItem('pending_checkout_data');
        navigate('/');
      }
    } catch (err) { 
      console.error("Order Error:", err); 
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-sans selection:bg-lime-400 bg-black">
      
      {/* LEFT: J&T SHIPPING FORM */}
      <div className="w-full lg:w-[55%] bg-black text-white p-8 lg:p-20 lg:pl-32 border-r border-zinc-900">
        <div className="max-w-xl mx-auto lg:mx-0">
          
          {/* --- BACK TO SHOP BUTTON --- */}
          <button 
            onClick={() => navigate('/')} 
            className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 hover:text-lime-400 transition-all mb-10 flex items-center gap-2 group"
          >
            <span className="text-lg group-hover:-translate-x-1 transition-transform">←</span> 
            Back to Shop
          </button>

          <div className="flex justify-between items-center mb-12">
            <h1 className="text-3xl font-black italic tracking-tighter uppercase">AR™ CHECKOUT</h1>
            {user && (
              <div className="flex items-center gap-3 bg-zinc-900 p-2 pr-4 rounded-full border border-zinc-800">
                <img src={user.picture} className="w-6 h-6 rounded-full" alt="" />
                <span className="text-[9px] font-black uppercase tracking-widest text-lime-400">{user.email}</span>
              </div>
            )}
          </div>

          {showLoginPrompt && (
            <div className="mb-10 p-8 bg-lime-400 rounded-2xl animate-bounce">
              <p className="text-black font-black uppercase text-xs mb-4 tracking-tighter">
                🔒 Almost there! Please sign in with Google to verify your identity.
              </p>
              <GoogleLogin
                onSuccess={handleLoginSuccess}
                onError={() => alert('Login Failed')}
                theme="filled_black"
                shape="pill"
              />
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-10">
            <section>
              <h2 className="text-xl font-black italic uppercase tracking-tight mb-5">Verified Contact</h2>
              {user ? (
                <input type="text" value={user.email} disabled 
                  className="w-full bg-zinc-800 border border-zinc-700 p-4 text-sm font-bold text-zinc-500 rounded cursor-not-allowed" />
              ) : (
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest italic">
                  * Email will be verified via Google Sign-In upon completion.
                </p>
              )}
            </section>

            <section className="space-y-5">
              <h2 className="text-xl font-black italic uppercase tracking-tight">Shipping Details (J&T Express)</h2>
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="First name" required value={formData.firstName} className="bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded" onChange={e => setFormData({...formData, firstName: e.target.value})} />
                <input type="text" placeholder="Last name" required value={formData.lastName} className="bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded" onChange={e => setFormData({...formData, lastName: e.target.value})} />
              </div>
              <input type="text" placeholder="House No. / Building / Street" required value={formData.address} className="w-full bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded" onChange={e => setFormData({...formData, address: e.target.value})} />
              <input type="text" placeholder="Barangay" required value={formData.barangay} className="w-full bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded text-lime-400" onChange={e => setFormData({...formData, barangay: e.target.value})} />
              
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="City / Municipality" required value={formData.city} className="bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded" onChange={e => setFormData({...formData, city: e.target.value})} />
                <input type="text" placeholder="Province / Region" required value={formData.province} className="bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded" onChange={e => setFormData({...formData, province: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="Postal Code" required value={formData.postalCode} className="bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded" onChange={e => setFormData({...formData, postalCode: e.target.value})} />
                <input type="text" placeholder="Phone Number" required value={formData.phone} className="bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded" onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>

              <input type="text" placeholder="Landmark (e.g. Near Brgy. Hall)" value={formData.landmark} className="w-full bg-zinc-900 border border-zinc-800 p-4 text-sm font-bold focus:border-lime-400 outline-none rounded italic" onChange={e => setFormData({...formData, landmark: e.target.value})} />
            </section>

            <button type="submit" className="w-full bg-lime-400 text-black py-6 font-black uppercase tracking-[0.3em] text-xs hover:bg-white transition-all duration-500 shadow-2xl">
              {user ? 'Complete Order' : 'Sign In & Complete Order'}
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT: ORDER SUMMARY */}
      <div className="w-full lg:w-[45%] bg-white text-black p-8 lg:p-20 lg:pr-32 flex flex-col justify-center">
        <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400 mb-10">Your Selection</h2>
        <div className="space-y-8 mb-12 flex-1 overflow-y-auto">
          {cart.map((item, i) => (
            <div key={i} className="flex justify-between items-center group animate-fade-up">
              <div className="flex gap-6 items-center">
                <div className="w-20 h-24 bg-zinc-900 relative overflow-hidden rounded-lg shadow-lg">
                  <img src={`${API_URL}/${item.image_path}`} className="w-full h-full object-cover" alt="" />
                  <span className="absolute -top-1 -right-1 bg-lime-400 text-black text-[9px] w-6 h-6 flex items-center justify-center font-black rounded-full">1</span>
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-tight">{item.name}</p>
                  <p className="text-[10px] text-zinc-500 font-black uppercase mt-1 italic">{item.size || 'M'}</p>
                </div>
              </div>
              <p className="text-sm font-black italic">₱{parseFloat(item.price).toLocaleString()}.00</p>
            </div>
          ))}
        </div>
        <div className="border-t-4 border-black pt-10 text-3xl font-black uppercase italic tracking-tighter flex justify-between">
          <span>Total</span>
          <span className="text-lime-600">₱{subtotal.toLocaleString()}.00</span>
        </div>
      </div>
    </div>
  );
}