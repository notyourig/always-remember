import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL, API_PHP } from '../config';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('M');
  const [cart, setCart] = useState([]);

  useEffect(() => {
    axios.get(`${API_PHP}/get_product_details.php?id=${id}`).then(res => setProduct(res.data));
    setCart(JSON.parse(localStorage.getItem('ar_cart')) || []);
  }, [id]);

  const handleBuyNow = () => {
    const item = { ...product, size: selectedSize, qty: 1 };
    localStorage.setItem('ar_cart', JSON.stringify([item]));
    navigate('/checkout'); // Diretso checkout gaya ng gusto mo
  };

  if (!product) return <div className="p-20 text-center font-black uppercase text-lime-400">Loading Piece...</div>;

  return (
    <div className="bg-white min-h-screen font-sans text-black selection:bg-lime-400">
      {/* NAVBAR */}
      <nav className="px-8 py-6 flex justify-between items-center border-b border-gray-100 sticky top-0 bg-white/90 backdrop-blur-md z-50">
        <Link to="/" className="text-2xl font-black italic tracking-tighter no-underline text-black">AR™</Link>
        <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest">
            <Link to="/" className="text-gray-400 no-underline hover:text-black">Home</Link>
            <Link to="/lookbook" className="text-gray-400 no-underline hover:text-black">Lookbook</Link>
            <span className="font-bold text-lime-600">Bag({cart.length})</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-20">
        {/* LEFT: PRODUCT IMAGE */}
        <div className="bg-[#f9f9f9] aspect-square flex items-center justify-center overflow-hidden border border-gray-100">
          <img src={`${API_URL}/${product.image_path}`} className="w-full h-full object-contain hover:scale-105 transition-transform duration-700" alt="" />
        </div>

        {/* RIGHT: DETAILS */}
        <div className="flex flex-col justify-center">
          <h1 className="text-4xl lg:text-6xl font-black uppercase italic tracking-tighter mb-4">{product.name}</h1>
          <p className="text-2xl font-bold mb-2 text-zinc-900">₱{parseFloat(product.price).toLocaleString()}.00 PHP</p>
          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-10">Tax included.</p>

          <div className="flex items-center gap-2 mb-10 bg-orange-50 w-fit px-3 py-1 rounded-full">
            <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
            <span className="text-[9px] font-black uppercase tracking-widest text-orange-600">Low Stock</span>
          </div>

          {/* SIZE SELECTION */}
          <div className="mb-12">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] block mb-5 text-gray-400">Select Size</label>
            <div className="flex flex-wrap gap-3">
              {['S', 'M', 'L', 'XL', '2XL', '3XL'].map(size => (
                <button key={size} onClick={() => setSelectedSize(size)}
                  className={`w-14 h-12 border-2 text-[10px] font-black transition-all ${selectedSize === size ? 'bg-black text-white border-black' : 'border-gray-100 hover:border-black'}`}>
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="space-y-4">
            <button className="w-full border-2 border-black py-5 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-all">
              Add to bag
            </button>
            <button onClick={handleBuyNow} className="w-full bg-[#b10000] text-white py-5 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-lime-400 hover:text-black transition-all">
              Buy it now
            </button>
          </div>

          <div className="mt-16 pt-10 border-t border-gray-100">
            <p className="text-[11px] leading-relaxed text-gray-500 italic font-medium uppercase tracking-tight">
              IMPORTANT: All Always Remember designs are unique and handcrafted. Please give us 5-7 working days to process and ship your order(s) from Taytay, PH.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}