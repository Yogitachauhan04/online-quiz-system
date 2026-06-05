import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student"
  });

  const submit = async () => {
    await axios.post("http://localhost:5000/auth/register", form);
    nav("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-[#2d0a1f] to-pink-700 px-4">

      <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl p-8 rounded-3xl animate-fadeIn">

        <h2 className="text-3xl font-bold text-white text-center">
          Create Account
        </h2>
        <br></br>
        <input
          type="text"
          placeholder="Full Name"
          className="w-full p-3 mb-4 rounded-xl bg-white/20 text-white placeholder-pink-200 
          outline-none border border-white/20 focus:border-pink-400"
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 mb-4 rounded-xl bg-white/20 text-white placeholder-pink-200 
          outline-none border border-white/20 focus:border-pink-400"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 mb-4 rounded-xl bg-white/20 text-white placeholder-pink-200 
          outline-none border border-white/20 focus:border-pink-400"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <select
          className="w-full p-3 mb-6 rounded-xl bg-white/20 text-white outline-none border border-white/20 
          focus:border-pink-400"
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option className="text-black" value="student">Student</option>
          <option className="text-black" value="admin">Admin</option>
        </select>

        <button
          onClick={submit}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-600 to-black 
          text-white font-semibold hover:scale-[1.03] shadow-lg transition"
        >
          Register
        </button>

        <p className="text-center text-pink-200 mt-4">
          Already have an account?
          <a href="/login" className="text-white ml-1 underline">Login</a>
        </p>

      </div>
    </div>
  );
}


