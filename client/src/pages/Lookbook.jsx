import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Import axios para sa API calls
import { Link } from 'react-router-dom';
import { API_URL, API_PHP } from '../config'; // Import config para sa URLs

export default function Lookbook() {
  const [cart, setCart] = useState([]);
  const [lookbookImages, setLookbookImages] = useState([]); // State para sa dynamic images
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Pag-load ng cart mula sa localStorage
    const savedCart = JSON.parse(localStorage.getItem('ar_cart')) || [];
    setCart(savedCart);

    // 2. Pag-fetch ng Lookbook images mula sa Database
    axios.get(`${API_PHP}/get_lookbook.php`)
      .then(res => {
        setLookbookImages(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching lookbook:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="bg-black text-white font-sans min-h-screen selection:bg-lime-400">
      
      {/* 1. NAVBAR */}
      <nav className="bg-black/90 backdrop-blur-md sticky top-0 z-50 px-8 py-5 flex justify-between items-center border-b border-gray-900">
        <Link to="/" className="text-2xl font-black italic tracking-tighter cursor-pointer text-white no-underline">AR™</Link>
        <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest">
            <Link to="/" className="cursor-pointer text-gray-400 hover:text-lime-400 transition no-underline">Shop</Link>
            <span className="cursor-pointer text-lime-400">Bag({cart.length})</span>
        </div>
      </nav>

      {/* 2. LOOKBOOK HEADER */}
      <div className="px-8 pt-20 pb-10">
        <h1 className="text-6xl sm:text-[120px] font-black uppercase italic tracking-tighter leading-none">
            Visual <br/>
            <span className="text-lime-400">Report</span>
        </h1>
        <div className="flex justify-between items-end mt-8 border-b border-gray-800 pb-8">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-gray-400">Volume 01 // Ian Gabriel Edition</p>
            <p className="text-[10px] uppercase tracking-widest hidden sm:block">Scroll Down</p>
        </div>
      </div>

      {/* 3. THE GALLERY (DYNAMIC GRID) */}
      <div className="max-w-[1800px] mx-auto px-4 pb-24">
        {loading ? (
          <div className="text-center py-20 font-black uppercase animate-pulse">Loading Visuals...</div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
            {lookbookImages.length > 0 ? lookbookImages.map((img) => (
                <div key={img.id} className="relative group overflow-hidden break-inside-avoid shadow-lg">
                    {/* IMAGE FIX: API_URL + image_path mula sa DB */}
                    <img 
                        src={`${API_URL}/${img.image_path}`} 
                        className="w-full h-auto grayscale group-hover:grayscale-0 scale-105 group-hover:scale-100 transition-all duration-[1.5s] ease-in-out"
                        alt={img.caption}
                        onError={(e) => e.target.src = "https://via.placeholder.com/1000?text=AR+VISUAL"} 
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-all"></div>
                    <div className="absolute bottom-6 left-6">
                        <p className="text-lime-400 text-[10px] font-black uppercase tracking-[0.3em] opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 delay-100 bg-black/50 px-2 py-1">
                            {img.caption}
                        </p>
                    </div>
                </div>
            )) : (
              <div className="col-span-full text-center py-20 text-gray-500 font-black uppercase italic">
                No visuals found. Upload some in the Admin Dashboard.
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. CALL TO ACTION FOOTER */}
      <div className="bg-lime-400 text-black py-24 text-center px-4">
        <h2 className="text-4xl sm:text-7xl font-black uppercase italic tracking-tighter mb-8">Seen Enough?</h2>
        <Link to="/">
            <button className="bg-black text-white px-16 py-5 text-xs font-black uppercase tracking-widest hover:scale-105 transition-all">
                Shop The Collection Now
            </button>
        </Link>
      </div>

       {/* 5. STANDARD FOOTER */}
       <footer className="bg-black text-white px-8 py-20 border-t border-gray-900">
         <div className="text-5xl font-black italic tracking-tighter mb-10">AR™</div>
         <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.3em]">© 2026 Always Remember. Taytay PH.</p>
      </footer>
    </div>
  );
}