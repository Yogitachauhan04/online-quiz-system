import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const submit = async () => {
    const res = await axios.post("http://localhost:5000/auth/login", form);

    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));

    if (res.data.user.role === "admin") nav("/admin");
    else nav("/student/quiz");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-[#2d0a1f] to-pink-700 px-4">

      <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl p-8 rounded-3xl animate-fadeIn">

        <h2 className="text-3xl font-bold text-white text-center">
          Welcome Back
        </h2>
        <p className="text-pink-200 text-center mb-6">Login to continue</p>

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
          className="w-full p-3 mb-6 rounded-xl bg-white/20 text-white placeholder-pink-200
          outline-none border border-white/20 focus:border-pink-400"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button
          onClick={submit}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-600 to-black 
          text-white font-semibold hover:scale-[1.03] shadow-lg transition"
        >
          Login
        </button>

        <p className="text-center text-pink-200 mt-4">
          Don't have an account?
          <a href="/register" className="text-white ml-1 underline">Register</a>
        </p>

      </div>
    </div>
  );
}


