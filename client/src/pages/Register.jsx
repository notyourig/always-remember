import { useState } from 'react';
import axios from 'axios';
import { API_PHP } from '../config';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${API_PHP}/register.php`, { username, password });
            if (res.data.status === 'success') {
                alert('Registered successfully! Please login.');
                navigate('/login');
            } else {
                alert('Error: ' + res.data.message);
            }
        } catch (err) { console.error(err); }
    };

    return (
        <div className="h-screen flex items-center justify-center bg-gray-100">
            <form onSubmit={handleRegister} className="bg-white p-10 shadow-xl rounded-lg w-96">
                <h2 className="text-2xl font-black uppercase mb-6 text-center">Create Account</h2>
                <input className="w-full mb-4 p-3 border rounded" placeholder="Username" onChange={e => setUsername(e.target.value)} required />
                <input className="w-full mb-6 p-3 border rounded" type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} required />
                <button className="w-full bg-black text-white p-3 font-bold uppercase rounded hover:bg-lime-400 hover:text-black transition">Sign Up</button>
                <Link to="/login" className="block text-center mt-4 text-sm underline">Already have an account? Login</Link>
            </form>
        </div>
    );
}