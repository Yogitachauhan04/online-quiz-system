import { FaBookOpen, FaCrown, FaPlay } from "react-icons/fa";

export default function Home() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-black via-[#4b0e2f] to-pink-200 flex justify-center items-center px-4">

      {/* Main Card */}
      <div className="max-w-3xl w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-xl p-10 text-center">

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
          Welcome to <span className="text-pink-300">Online Quiz System</span>
        </h1>

        <p className="text-pink-100 text-lg">
          Test your knowledge with beautiful, simple, and engaging quizzes.
        </p>

        {/* Buttons */}
        <div className="mt-8 flex justify-center gap-4">
          <a
            href="/login"
            className="px-7 py-3 rounded-xl bg-pink-600 text-white font-semibold shadow-md hover:bg-pink-700 transition"
          >
            Start Quiz
          </a>

          <a
            href="/register"
            className="px-7 py-3 rounded-xl border border-white/40 text-white hover:bg-white/20 transition font-semibold"
          >
            Create Account
          </a>
        </div>

        {/* Features */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-white/10 p-6 rounded-2xl border border-white/20 shadow-md hover:scale-105 transition">
            <FaBookOpen className="text-white text-3xl mx-auto mb-2" />
            <h3 className="text-white font-semibold text-lg">Learn</h3>
            <p className="text-pink-100 text-sm">Practice concepts anytime.</p>
          </div>

          <div className="bg-white/10 p-6 rounded-2xl border border-white/20 shadow-md hover:scale-105 transition">
            <FaPlay className="text-white text-3xl mx-auto mb-2" />
            <h3 className="text-white font-semibold text-lg">Play</h3>
            <p className="text-pink-100 text-sm">Improve with instant results.</p>
          </div>

          <div className="bg-white/10 p-6 rounded-2xl border border-white/20 shadow-md hover:scale-105 transition">
            <FaCrown className="text-white text-3xl mx-auto mb-2" />
            <h3 className="text-white font-semibold text-lg">Compete</h3>
            <p className="text-pink-100 text-sm">Beat the leaderboard.</p>
          </div>

        </div>

       
      </div>
    </div>
  );
}

