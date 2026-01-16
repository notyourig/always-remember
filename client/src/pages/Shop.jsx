import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL, API_PHP } from '../config';
import bannerImg from '../assets/banner.png'; 
import arlogo from '../assets/arlogo.jpg'; 

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPreloading, setIsPreloading] = useState(true); 
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState(null); 
  
  const navigate = useNavigate(); 
  const shopSectionRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsPreloading(false), 1500);

    // 1. FETCH PRODUCTS
    axios.get(`${API_PHP}/get_products.php`)
      .then(res => {
        setProducts(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch Error:", err);
        setLoading(false);
      });

    // 2. SAFE FETCH: Cart Data
    const savedCart = localStorage.getItem('ar_cart');
    if (savedCart && savedCart !== "undefined") {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) { setCart([]); }
    }

    // 3. SAFE FETCH: User Data (Iwas Blank Page at Buggy Redirect)
    const savedUser = localStorage.getItem('ar_user');
    if (savedUser && savedUser !== "undefined" && savedUser !== "null") {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("JSON Error:", e);
        localStorage.removeItem('ar_user'); 
      }
    }

    // SECURITY CHECK: Siguraduhing WALANG automatic navigate('/admin') dito.
    return () => clearTimeout(timer);
  }, []);

  const handleLogout = () => {
    // BURAHIN LAHAT para malinis ang session
    localStorage.removeItem('ar_user');
    localStorage.removeItem('admin_token');
    localStorage.removeItem('pending_checkout_data');
    setUser(null);
    alert("Logged out successfully.");
    navigate('/');
  };

  const addToBag = (product) => {
    const updatedCart = [...cart, product];
    setCart(updatedCart);
    localStorage.setItem('ar_cart', JSON.stringify(updatedCart));
    setIsCartOpen(true); 
  };

  const removeFromCart = (index) => {
    const updatedCart = cart.filter((_, i) => i !== index);
    setCart(updatedCart);
    localStorage.setItem('ar_cart', JSON.stringify(updatedCart));
  };

  const scrollToShop = () => {
    shopSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const totalPrice = cart.reduce((total, item) => total + parseFloat(item.price), 0);

  return (
    <div className="font-sans text-black bg-white selection:bg-lime-400 relative scroll-smooth overflow-x-hidden">
      
      <style>{`
        @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; visibility: hidden; } }
        .preloader-exit { animation: fadeOut 0.5s ease-in-out forwards; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-up { animation: fadeInUp 0.8s ease-out forwards; }
      `}</style>

      {isPreloading && (
        <div className="fixed inset-0 z-[500] bg-black flex flex-col items-center justify-center p-4">
          <div className="flex flex-col items-center gap-5">
            <img src={arlogo} className="h-20 md:h-28 w-auto invert grayscale animate-pulse" alt="Loading..." />
            <h2 className="text-white text-[10px] md:text-xs font-black uppercase tracking-[0.8em] ml-[0.8em]">Always Remember</h2>
          </div>
        </div>
      )}

      <div className={`${isPreloading ? 'opacity-0' : 'opacity-100 transition-opacity duration-700'}`}>
        
        {/* --- CART DRAWER --- */}
        <div className={`fixed inset-0 z-[100] transition-all duration-700 ${isCartOpen ? 'visible' : 'invisible'}`}>
          <div className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-700 ${isCartOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setIsCartOpen(false)}></div>
          <div className={`absolute right-0 w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-8 transition-transform duration-700 transform ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
             <div className="flex justify-between items-center mb-10 border-b pb-6">
                <h2 className="text-xl font-black italic uppercase tracking-tighter text-black">Your Bag ({cart.length})</h2>
                <button onClick={() => setIsCartOpen(false)} className="text-[10px] font-black uppercase tracking-widest hover:text-red-500">Close</button>
             </div>
             <div className="flex-1 overflow-y-auto space-y-6">
                {cart.length > 0 ? cart.map((item, index) => (
                  <div key={index} className="flex gap-4 border-b border-gray-100 pb-4">
                    <img src={`${API_URL}/${item.image_path}`} className="w-16 h-20 object-cover rounded" alt="" />
                    <div className="flex-1">
                      <h3 className="text-[10px] font-black uppercase">{item.name}</h3>
                      <p className="text-[10px] font-black mt-1">₱{item.price}</p>
                      <button onClick={() => removeFromCart(index)} className="text-[9px] font-black text-red-500 uppercase mt-2">Remove</button>
                    </div>
                  </div>
                )) : (
                  <p className="text-center text-zinc-400 text-[10px] font-black uppercase italic mt-20">Your bag is empty.</p>
                )}
             </div>
             <div className="mt-8 border-t-2 border-black pt-6">
                <div className="flex justify-between items-center mb-6 font-black">
                  <span className="text-[10px] uppercase tracking-widest">Subtotal</span>
                  <span className="text-lg italic text-lime-600">₱{totalPrice.toLocaleString()}</span>
                </div>
                <button onClick={() => user ? navigate('/checkout') : navigate('/login')} className="w-full bg-black text-white py-5 text-[10px] font-black uppercase hover:bg-lime-400 hover:text-black transition-all">
                  {user ? "Proceed to Checkout" : "Login to Checkout"}
                </button>
             </div>
          </div>
        </div>

        {/* --- HEADER (NAVBAR) --- */}
        <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 px-6 md:px-12 py-4 flex justify-between items-center border-b border-gray-100">
          <Link to="/" className="flex items-center gap-3 no-underline group">
              <img src={arlogo} className="h-8 md:h-10 w-auto object-contain transition-transform group-hover:scale-105" alt="AR Logo" />
              <span className="text-sm md:text-lg font-black italic tracking-tighter uppercase text-black">Always Remember</span>
          </Link>
          
          <div className="flex gap-4 md:gap-8 text-[9px] md:text-[10px] font-black uppercase items-center">
              <Link to="/lookbook" className="hidden sm:block no-underline text-gray-400 hover:text-black">Lookbook</Link>
              
              {user ? (
                <div className="flex items-center gap-3 bg-zinc-50 p-1.5 pr-4 rounded-full border border-zinc-100 group relative">
                  <img src={user.picture || arlogo} className="h-7 w-7 rounded-full shadow-sm object-cover" alt="Profile" />
                  <span className="hidden md:block text-[9px] font-black tracking-widest uppercase">{user.name.split(' ')[0]}</span>
                  {/* ADMIN LINK: John Carl only */}
                  {user.email === "johncarl@gmail.com" && (
                    <Link to="/admin" className="text-[8px] text-lime-600 font-black ml-2 uppercase hover:underline">Admin</Link>
                  )}
                  <button onClick={handleLogout} className="text-[8px] text-red-500 hover:underline font-black ml-2 uppercase">Logout</button>
                </div>
              ) : (
                <Link to="/login" className="text-black hover:text-lime-600 transition-colors tracking-widest">Login / Join</Link>
              )}

              <button onClick={() => setIsCartOpen(true)} className="font-bold text-black border-2 border-black px-3 py-1.5 md:px-5 md:py-2.5 hover:bg-black hover:text-white transition-all">
                  Bag({cart.length})
              </button>
          </div>
        </nav>

        {/* --- HERO SECTION --- */}
        <div className="relative w-full min-h-[75vh] md:min-h-screen bg-black flex items-center justify-center overflow-hidden">
          <img src={bannerImg} className="absolute inset-0 w-full h-full object-cover opacity-30" alt="" />
          <div className="relative z-10 text-center px-4 animate-fade-up">
            <p className="text-lime-400 font-black text-[9px] md:text-[10px] tracking-[0.4em] uppercase mb-4">Selected Pieces / ALWAYS REMEMBER CLO.</p>
            <h1 className="text-white text-5xl md:text-8xl lg:text-[150px] font-black leading-[0.9] uppercase italic tracking-tighter mb-10">
               ALWAYS <br/> <span className="text-transparent border-white" style={{ WebkitTextStroke: '1px white' }}>REMEMBER</span>
            </h1>
            <button onClick={scrollToShop} className="bg-white text-black px-10 py-5 md:px-16 md:py-6 text-[10px] font-black uppercase tracking-[0.4em] hover:bg-lime-400 transition-all">Shop Drop</button>
          </div>
        </div>

        {/* --- PRODUCT GRID --- */}
        <div ref={shopSectionRef} className="max-w-[1700px] mx-auto px-6 md:px-12 py-20 md:py-32">
          <h2 className="text-4xl md:text-7xl font-black uppercase italic mb-12 md:mb-24 border-l-8 border-black pl-5">New Drops</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-x-12 md:gap-y-24">
            {products.map((item) => (
              <div key={item.id} className="group relative">
                <Link to={`/product/${item.id}`}>
                  <div className="bg-[#f9f9f9] aspect-[3/4] overflow-hidden rounded-lg">
                    <img src={`${API_URL}/${item.image_path}`} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" alt={item.name} />
                  </div>
                </Link>
                <div className="mt-6 flex justify-between font-black uppercase text-xs md:text-sm italic">
                  <span>{item.name}</span>
                  <span className="text-gray-400 font-bold">₱{item.price}</span>
                </div>
                <button onClick={() => addToBag(item)} className="mt-4 w-full bg-black text-white py-4 text-[9px] md:text-[10px] font-black uppercase hover:bg-lime-400 hover:text-black transition-all">Add to Bag +</button>
              </div>
            ))}
          </div>
        </div>

        {/* --- FOOTER --- */}
        <footer className="bg-black text-white px-6 md:px-12 py-20 md:py-32 border-t border-gray-900">
           <div className="flex flex-col md:flex-row justify-between items-center gap-10">
              <div className="flex items-center gap-3">
                  <img src={arlogo} className="h-10 md:h-16 w-auto invert grayscale" alt="" />
                  <span className="text-xl md:text-2xl font-black italic uppercase text-white">Always Remember</span>
              </div>
              <p className="text-[8px] md:text-[10px] text-gray-500 font-bold uppercase tracking-[0.5em]">© 2026 AR CLO. TAYTAY PH.</p>
           </div>
        </footer>
      </div>
    </div>
  );
}