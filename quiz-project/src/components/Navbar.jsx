import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const nav = useNavigate();

  const logout = () => {
    localStorage.clear();
    nav("/login");
  };

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <nav className="w-full bg-gradient-to-r from-black via-[#2d0a1f] to-pink-700 text-white px-8 py-4 shadow-lg flex items-center justify-between">

      {/* Logo */}
      <h1 className="text-xl font-bold tracking-wide">
        Online Quiz System
      </h1>

      {/* Links */}
      <div className="flex items-center gap-6 text-sm font-semibold">

        {/* If NOT logged in */}
        {!user.role && (
          <>
            <Link className="hover:text-pink-300 transition" to="/register">
              Register
            </Link>

            <Link className="hover:text-pink-300 transition" to="/login">
              Login
            </Link>
          </>
        )}

        {/* Student */}
        {user.role === "student" && (
          <Link className="hover:text-pink-300 transition" to="/student/quiz">
            Quizzes
          </Link>
        )}

        {/* Admin */}
        {user.role === "admin" && (
          <Link className="hover:text-pink-300 transition" to="/admin">
            Admin Panel
          </Link>
        )}

        {/* Logout Button
        {user.role && (
          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 px-4 py-1.5 rounded-lg font-medium shadow transition"
          >
            Logout
          </button>
        )} */}
      </div>
    </nav>
  );
}
