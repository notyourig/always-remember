import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, API_PHP } from '../config';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [lookbook, setLookbook] = useState([]);
  const [orders, setOrders] = useState([]); 
  const [activeTab, setActiveTab] = useState('inventory'); 
  const navigate = useNavigate();
  
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pFile, setPFile] = useState(null);

  const [lbCaption, setLbCaption] = useState('');
  const [lbFile, setLbFile] = useState(null);

  // --- PRINT WAYBILL LOGIC PARA SA J&T EXPRESS ---
  const printWaybill = (order) => {
    const printWindow = window.open('', '_blank');
    const items = JSON.parse(order.items_json);
    
    printWindow.document.write(`
      <html>
        <head>
          <title>J&T Waybill - ${order.fullname}</title>
          <style>
            body { font-family: 'Arial', sans-serif; padding: 20px; color: black; }
            .waybill-box { border: 3px solid black; width: 400px; padding: 20px; margin: auto; }
            .header { border-bottom: 2px solid black; padding-bottom: 10px; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; }
            .jnt-logo { font-size: 28px; font-weight: 900; font-style: italic; }
            .section { margin-bottom: 15px; }
            .label { font-size: 10px; font-weight: bold; text-transform: uppercase; color: #666; margin-bottom: 2px; }
            .data { font-size: 14px; font-weight: bold; display: block; line-height: 1.2; }
            .items-list { border-top: 1px dashed black; margin-top: 15px; padding-top: 10px; font-size: 12px; }
            .cod-box { margin-top: 20px; text-align: center; border: 2px solid black; padding: 10px; font-size: 18px; font-weight: 900; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="waybill-box">
            <div class="header">
              <div class="jnt-logo">J&T <span style="color:red">EXPRESS</span></div>
              <div style="font-weight:bold; font-size:12px;">Standard</div>
            </div>
            
            <div class="section">
              <div class="label">Receiver (Para kay):</div>
              <span class="data">${order.fullname}</span>
              <span class="data">${order.phone}</span>
              <span class="data">${order.address}, ${order.barangay}, ${order.city}, ${order.province} ${order.postal_code}</span>
              <span class="data" style="font-weight:normal; font-style:italic; font-size:11px; margin-top:5px;">Landmark: ${order.landmark || 'N/A'}</span>
            </div>

            <div class="section" style="border-top: 1px solid #eee; padding-top: 10px;">
              <div class="label">Sender (Mula kay):</div>
              <span class="data">ALWAYS REMEMBER CLO.</span>
              <span class="data">09123456789</span>
              <span class="data">Taytay, Rizal, South Luzon</span>
            </div>

            <div class="items-list">
              <div class="label">Items:</div>
              ${items.map(item => `<div>• ${item.name} (${item.size}) x ${item.qty || 1}</div>`).join('')}
            </div>

            <div class="cod-box">
              COD: ₱${parseFloat(order.total_amount).toLocaleString()}.00
            </div>
          </div>
          <script>setTimeout(() => { window.print(); window.close(); }, 500);</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const fetchData = async () => {
    try {
      const prodRes = await axios.get(`${API_PHP}/get_products.php`);
      setProducts(prodRes.data);
      const lbRes = await axios.get(`${API_PHP}/get_lookbook.php`);
      setLookbook(lbRes.data);
      const orderRes = await axios.get(`${API_PHP}/get_orders.php`);
      if (Array.isArray(orderRes.data)) {
        setOrders(orderRes.data);
      }
    } catch (err) { console.error("Fetch Error:", err); }
  };

  useEffect(() => { 
    if (!localStorage.getItem('admin_token')) { navigate('/login'); }
    fetchData(); 
  }, [navigate, activeTab]);

  const uploadProduct = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', pName); fd.append('price', pPrice); fd.append('image', pFile);
    try {
        const res = await axios.post(`${API_PHP}/add_product.php`, fd);
        if(res.data.status === 'success') { alert('Product Added!'); fetchData(); setPName(''); setPPrice(''); setPFile(null); }
    } catch (err) { console.error(err); }
  };

  const uploadLookbook = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('caption', lbCaption); fd.append('image', lbFile);
    try {
        const res = await axios.post(`${API_PHP}/add_lookbook.php`, fd);
        if(res.data.status === 'success') { alert('Visual Added!'); fetchData(); setLbCaption(''); setLbFile(null); }
    } catch (err) { console.error(err); }
  };

  const deleteItem = async (type, id) => {
    if (window.confirm(`Remove this ${type}?`)) {
        const endpoint = type === 'product' ? 'delete_product.php' : 'delete_lookbook.php';
        try {
            const res = await axios.post(`${API_PHP}/${endpoint}`, { id });
            if (res.data.status === 'success') { fetchData(); }
        } catch (err) { console.error(err); }
    }
  };

  const handleLogout = () => { localStorage.clear(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans selection:bg-lime-400">
      
      {/* SIDEBAR */}
      <div className="w-64 bg-black text-white p-8 sticky top-0 h-screen flex flex-col justify-between">
        <div>
            <h1 className="text-2xl font-black italic text-lime-400 tracking-tighter">AR ADMIN</h1>
            <ul className="mt-10 space-y-6 text-[10px] font-black uppercase tracking-[0.2em]">
                <li onClick={() => setActiveTab('inventory')} className={`cursor-pointer transition ${activeTab === 'inventory' ? 'text-lime-400' : 'text-gray-500 hover:text-white'}`}>Inventory</li>
                <li onClick={() => setActiveTab('orders')} className={`cursor-pointer transition ${activeTab === 'orders' ? 'text-lime-400' : 'text-gray-500 hover:text-white'}`}>Orders</li>
            </ul>
        </div>
        <button onClick={handleLogout} className="text-[10px] font-black uppercase tracking-widest text-red-500 text-left transition">Logout Account</button>
      </div>

      <div className="flex-1 p-10 overflow-y-auto">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter mb-10">
            {activeTab === 'inventory' ? 'Management Portal' : 'Order Management'}
        </h2>
        
        {activeTab === 'inventory' ? (
          <>
            {/* INVENTORY FORMS (REMAINS THE SAME) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-sm font-black uppercase mb-8 border-l-4 border-black pl-4">Add Shop Product</h2>
                <form onSubmit={uploadProduct} className="space-y-6">
                  <input type="text" placeholder="Product Name" value={pName} onChange={e => setPName(e.target.value)} className="w-full border-b-2 p-2 text-xs font-bold focus:outline-none" required />
                  <input type="number" placeholder="Price (PHP)" value={pPrice} onChange={e => setPPrice(e.target.value)} className="w-full border-b-2 p-2 text-xs font-bold focus:outline-none" required />
                  <input type="file" onChange={e => setPFile(e.target.files[0])} className="mt-2 block w-full text-[10px]" required />
                  <button className="bg-black text-white w-full py-4 text-[10px] font-black uppercase tracking-widest hover:bg-lime-400 hover:text-black transition-all">Upload Product</button>
                </form>
              </div>
              <div className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-sm font-black uppercase mb-8 border-l-4 border-lime-400 pl-4">Add Lookbook Photo</h2>
                <form onSubmit={uploadLookbook} className="space-y-6">
                  <input type="text" placeholder="Visual Caption" value={lbCaption} onChange={e => setLbCaption(e.target.value)} className="w-full border-b-2 p-2 text-xs font-bold focus:outline-none" required />
                  <input type="file" onChange={e => setLbFile(e.target.files[0])} className="mt-2 block w-full text-[10px]" required />
                  <button className="bg-lime-400 text-black w-full py-4 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all">Upload Visual</button>
                </form>
              </div>
            </div>
            {/* INVENTORY TABLE */}
            <h3 className="mt-16 mb-6 font-black uppercase italic text-2xl">Shop Inventory</h3>
            <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100 mb-16">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        <tr><th className="p-6">Preview</th><th className="p-6">Details</th><th className="p-6">Price</th><th className="p-6 text-right">Action</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {products.map(p => (
                            <tr key={p.id} className="hover:bg-gray-50 transition">
                                <td className="p-6"><img src={`${API_URL}/${p.image_path}`} className="h-16 w-12 object-cover rounded shadow-sm" alt="" /></td>
                                <td className="p-6 font-black uppercase text-xs">{p.name}</td>
                                <td className="p-6 font-bold text-gray-400 italic text-xs">PHP {p.price}</td>
                                <td className="p-6 text-right"><button onClick={() => deleteItem('product', p.id)} className="text-red-500 font-black text-[9px] uppercase">Remove</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </>
        ) : (
          /* --- FIXED ORDERS VIEW WITH PRINT BUTTON --- */
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 text-[10px] font-black uppercase tracking-widest text-gray-400">
                <tr>
                  <th className="p-6">J&T Shipping Label Details</th>
                  <th className="p-6 text-center">Order Items</th>
                  <th className="p-6 text-right">Action / Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.length > 0 ? orders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition">
                    <td className="p-6">
                      <p className="font-black uppercase text-sm mb-1">{order.fullname}</p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase leading-tight">
                        {order.address}, {order.barangay}, <br />
                        {order.city}, {order.province} {order.postal_code}
                      </p>
                      <p className="text-[10px] text-lime-600 font-black mt-2 tracking-widest">TEL: {order.phone}</p>
                      <p className="text-[9px] text-gray-400 italic mt-1 uppercase">Landmark: {order.landmark || 'None'}</p>
                    </td>
                    <td className="p-6 text-center">
                      {order.items_json ? (
                        (() => {
                          try {
                            const items = JSON.parse(order.items_json);
                            return items.map((item, i) => (
                              <p key={i} className="text-[10px] font-black uppercase text-gray-400 mb-1 leading-none">
                                {item.name} ({item.size}) x {item.qty || 1}
                              </p>
                            ));
                          } catch (e) { return <span className="text-red-500 text-[9px]">Data Error</span>; }
                        })()
                      ) : "No Items"}
                    </td>
                    <td className="p-6 text-right">
                      <p className="text-[10px] font-black text-black uppercase mb-1">{order.client_email}</p>
                      <p className="text-xs font-black italic text-lime-600 mb-4">
                        ₱{parseFloat(order.total_amount || 0).toLocaleString()}.00
                      </p>
                      {/* PRINT BUTTON */}
                      <button 
                        onClick={() => printWaybill(order)}
                        className="bg-black text-white px-5 py-2 text-[9px] font-black uppercase tracking-[0.2em] hover:bg-lime-400 hover:text-black transition-all"
                      >
                        Print Waybill
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="3" className="p-20 text-center font-black uppercase italic text-gray-300">NO ORDERS RECEIVED YET.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}