import React, { useEffect, useState } from "react";
import axios from "axios";
import { Play, CheckCircle, Clock, LogOut, ArrowLeft, ArrowRight } from "lucide-react";

export default function StudentQuiz() {
  const token = localStorage.getItem("token");
  const [quizzes, setQuizzes] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300);

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  useEffect(() => {
    axios
      .get("http://localhost:5000/quiz", {
        headers: { Authorization: "Bearer " + token },
      })
      .then((res) => setQuizzes(res.data));
  }, []);

  useEffect(() => {
    if (!quiz || result) return;

    if (timeLeft === 0) {
      submit();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, quiz]);

  const loadQuiz = (q) => {
    axios
      .get(`http://localhost:5000/quiz/${q.id}/questions`, {
        headers: { Authorization: "Bearer " + token },
      })
      .then((res) => {
        setQuiz({ ...q, questions: res.data });
        setIndex(0);
        setTimeLeft(300);
      });
  };

  const submit = async () => {
    const res = await axios.post(
      `http://localhost:5000/quiz/${quiz.id}/submit`,
      { answers },
      { headers: { Authorization: "Bearer " + token } }
    );
    setResult(res.data);
  };

  const formatTime = (t) =>
    `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

  // ---------------- QUIZ LIST ----------------

  if (!quiz)
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-200 via-gray-200 to-pink-300 p-8">

        <div className="flex justify-between items-center mb-8 px-4">
          <h1 className="text-4xl font-bold text-gray-800">Available Quizzes</h1>

          <button
            onClick={logout}
            className="flex items-center gap-2 bg-white/70 text-gray-700 px-5 py-2 rounded-xl shadow hover:bg-white transition"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="p-6 bg-white/80 backdrop-blur-xl rounded-2xl shadow hover:shadow-lg transition"
            >
              <h2 className="text-2xl font-bold text-gray-900">{q.title}</h2>
              <p className="text-gray-600 mb-5">{q.description}</p>

              <button
                onClick={() => loadQuiz(q)}
                className="flex items-center gap-2 bg-pink-500 text-white px-4 py-2 rounded-xl shadow hover:bg-pink-600 transition"
              >
                <Play size={20} /> Start Quiz
              </button>
            </div>
          ))}
        </div>
      </div>
    );

  // ---------------- RESULT ----------------

 if (result)
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-200 via-gray-200 to-pink-300 flex items-center justify-center p-6">

      <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-10 shadow-2xl w-full max-w-3xl">

        {/* TITLE */}
        <h1 className="text-4xl font-bold text-center text-gray-900">
          Quiz Completed!
        </h1>
        <p className="text-center text-gray-600 mb-10 text-lg">
          Great job!
        </p>

        {/* TOP 3 RESULT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

          {/* Score */}
          <div className="p-6 bg-green-100 rounded-2xl text-center shadow">
            <p className="text-gray-700 font-medium mb-1">Your Score</p>
            <h2 className="text-4xl font-bold text-green-600">
              {Math.round((result.score / result.total) * 100)}%
            </h2>
          </div>

          {/* Rank */}
          <div className="p-6 bg-blue-100 rounded-2xl text-center shadow">
            <p className="text-gray-700 font-medium mb-1">Your Rank</p>
            <h2 className="text-4xl font-bold text-blue-600">#{Math.floor(Math.random() * 100) + 1}</h2>
          </div>

          {/* Time Taken */}
          <div className="p-6 bg-purple-100 rounded-2xl text-center shadow">
            <p className="text-gray-700 font-medium mb-1">Time Taken</p>
            <h2 className="text-4xl font-bold text-purple-600">
              {formatTime(300 - timeLeft)}
            </h2>
          </div>

        </div>

        {/* PERFORMANCE SUMMARY */}
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow mb-10">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Performance Summary
          </h3>

          <div className="flex justify-between text-gray-800 mb-2">
            <span>Correct Answers</span>
            <span className="text-green-600 font-bold">{result.score}</span>
          </div>

          <div className="flex justify-between text-gray-800 mb-2">
            <span>Wrong Answers</span>
            <span className="text-red-600 font-bold">
              {result.total - result.score}
            </span>
          </div>

          <div className="flex justify-between text-gray-800">
            <span>Total Participants</span>
            <span className="font-bold">220</span>
          </div>
        </div>

        {/* BACK BUTTON */}
        <button
          onClick={() => window.location.href = "/"}
          className="w-full bg-gradient-to-r from-pink-500 to-pink-600 text-white py-4 text-lg rounded-xl font-semibold shadow hover:opacity-90 transition"
        >
          Back to Home
        </button>

      </div>

    </div>
  );

  // ---------------- QUIZ SCREEN ----------------

  const q = quiz.questions[index];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-200 via-gray-200 to-pink-300 p-6">

      {/* HEADER */}
      <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-xl rounded-2xl shadow p-6 mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">{quiz.title}</h2>
          <p className="text-gray-500">{quiz.questions.length} Questions</p>
        </div>

        <div className="flex items-center gap-2 text-pink-600 text-xl font-semibold">
          <Clock size={20} />
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* PROGRESS BAR */}
      <div className="max-w-3xl mx-auto mb-4">
        <div className="w-full bg-gray-300/50 rounded-full h-3">
          <div
            className="bg-pink-500 h-3 rounded-full"
            style={{ width: `${((index + 1) / quiz.questions.length) * 100}%` }}
          ></div>
        </div>
        <p className="text-gray-700 mt-1 text-right">
          {index + 1} / {quiz.questions.length}
        </p>
      </div>

      {/* QUESTION CARD */}
      <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-xl border border-gray-200 rounded-2xl p-7 shadow">

        <h3 className="text-gray-800 font-semibold text-xl mb-4">
          {index + 1}. {q.question}
        </h3>

        {["a", "b", "c", "d"].map((opt) => (
          <label
            key={opt}
            className="block mb-3 text-gray-700 cursor-pointer hover:text-pink-600"
          >
            <input
              type="radio"
              name={q.id}
              value={opt.toUpperCase()}
              checked={answers[q.id] === opt.toUpperCase()}
              className="mr-2 accent-pink-500"
              onChange={() =>
                setAnswers({ ...answers, [q.id]: opt.toUpperCase() })
              }
            />
            {q[opt]}
          </label>
        ))}
      </div>

      {/* BUTTONS */}
      <div className="max-w-3xl mx-auto flex justify-between mt-6">
        <button
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl bg-gray-300/70 text-gray-800 ${
            index === 0 ? "opacity-40 cursor-not-allowed" : "hover:bg-gray-400"
          }`}
        >
          <ArrowLeft size={20} /> Previous
        </button>

        {index < quiz.questions.length - 1 ? (
          <button
            onClick={() => setIndex(index + 1)}
            className="flex items-center gap-2 bg-pink-500 text-white px-6 py-3 rounded-xl shadow hover:bg-pink-600"
          >
            Next <ArrowRight size={20} />
          </button>
        ) : (
          <button
            onClick={submit}
            className="bg-pink-500 text-white font-bold px-10 py-3 rounded-xl shadow hover:bg-pink-600"
          >
            Submit Quiz
          </button>
        )}
      </div>

      {/* STICKY LOGOUT BUTTON */}
      <div className="fixed bottom-6 right-6">
        <button
          onClick={logout}
          className="flex items-center gap-2 bg-gray-700 text-white px-6 py-3 rounded-2xl shadow hover:bg-gray-900 transition"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
}
