// src/pages/AdminDashboard.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  BarChart2,
  PlusCircle,
  ListChecks,
  Trash2,
  Edit3,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

/*
  Professional single-file Admin Dashboard
  - Tabs: Users | Attempts | Quizzes | Add Quiz | Questions | Chart
  - Uses your backend endpoints (see comment in assistant message)
  - Theme matches your project (dark/pink accents)
*/

export default function AdminDashboard() {
  const token = localStorage.getItem("token");
  const authHeader = { headers: { Authorization: "Bearer " + token } };

  // global stats
  const [stats, setStats] = useState({ students: 0, quizzes: 0, attempts: 0 });

  // ui state
  const [tab, setTab] = useState("users"); // default to Users tab
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // data
  const [students, setStudents] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [chartData, setChartData] = useState([]);

  // create quiz form
  const [quizForm, setQuizForm] = useState({ title: "", description: "" });
  const [createdQuizId, setCreatedQuizId] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", role: "" });

const openEditUser = (user) => {
  setEditUser(user);
  setEditForm({ name: user.name, email: user.email, role: user.role });
};

const closeEditUser = () => setEditUser(null);
const [editAttempt, setEditAttempt] = useState(null);
const [attemptForm, setAttemptForm] = useState({
  score: "",
  total: "",
});
const [showQuizEdit, setShowQuizEdit] = useState(false);
const [editQuizData, setEditQuizData] = useState({
  id: "",
  title: "",
  description: ""
});

  // add question form
  const [q, setQ] = useState({
    question_text: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct: "A",
  });

  // fetch stats (top-level) on mount and when things change
  useEffect(() => {
    fetchAllStats();
    // eslint-disable-next-line
  }, []);

  // refresh useful lists whenever tab changes
  useEffect(() => {
    if (tab === "users") fetchStudents();
    if (tab === "attempts") fetchAttempts();
    if (tab === "quizzes") fetchQuizzes();
    if (tab === "questions") {
      // if a quiz selected -> fetch questions; otherwise fetch quizzes to choose from
      fetchQuizzes();
    }
    if (tab === "chart") fetchChartData();
    // eslint-disable-next-line
  }, [tab]);

  // ---------- FETCH FUNCTIONS ----------
  const fetchAllStats = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/admin/stats", authHeader);
      // backend returns: { students, quizzes, attempts, recent_logins }
      setStats({
        students: res.data.students ?? 0,
        quizzes: res.data.quizzes ?? 0,
        attempts: res.data.attempts ?? 0,
      });
      setLoading(false);
    } catch (e) {
      setLoading(false);
      showToast("Failed to load stats");
    }
  };

const fetchStudents = async () => {
  try {
    setLoading(true);

    const res = await axios.get("http://localhost:5000/admin/students", authHeader);

    console.log("STUDENTS API RESPONSE =", res.data);  // 🔥 ADD THIS LINE

    setStudents(res.data || []);

    setLoading(false);
  } catch (e) {
    setLoading(false);
    console.log("ERROR LOADING STUDENTS =", e);  // optional
    showToast("Failed to load students");
  }
};


const fetchAttempts = async () => {
  try {
    const res = await axios.get("http://localhost:5000/admin/attempts", authHeader);

    console.log("ATTEMPTS API RESPONSE =", res.data);   // ADD THIS

    setAttempts(res.data || []);
  } catch (e) {
    console.log("ATTEMPTS API ERROR =", e);
  }
};
const openEditAttempt = (attempt) => {
  setEditAttempt(attempt);
  setAttemptForm({
    score: attempt.score,
    total: attempt.total,
  });
};

const closeEditAttempt = () => setEditAttempt(null);


const fetchQuizzes = async () => {
  try {
    const res = await axios.get("http://localhost:5000/admin/quizzes", authHeader);

    console.log("QUIZZES API RESPONSE =", res.data);  // ADD THIS

    setQuizzes(res.data || []);
  } catch (err) {
    console.log("QUIZ API ERROR =", err);
  }
};


  const fetchQuestionsForQuiz = async (quizId) => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/quiz/${quizId}/questions`, authHeader);
      // your quiz route returns question rows
      setQuestions(res.data || []);
      setLoading(false);
    } catch (e) {
      setLoading(false);
      showToast("Failed to load questions");
    }
  };

  const fetchChartData = async () => {
    try {
      // simple derived chart using attempts count per quiz (fallback if you don't have a dedicated endpoint)
      const res = await axios.get("http://localhost:5000/admin/attempts", authHeader);
      const rows = res.data || [];
      // reduce to counts per quiz title (top 7)
      const map = {};
      rows.forEach((r) => {
        const k = r.quiz || "Unknown";
        map[k] = (map[k] || 0) + 1;
      });
      const arr = Object.keys(map).map((k) => ({ quiz: k, attempts: map[k] }));
      setChartData(arr.slice(0, 10));
    } catch (e) {
      showToast("Failed to load chart data");
    }
  };

  // ---------- ACTIONS (Create / Add / Delete) ----------
  const createQuiz = async () => {
    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/admin/quiz", quizForm, authHeader);
      setCreatedQuizId(res.data.id);
      showToast("Quiz created — go to Add Questions tab");
      setTab("add-questions");
      fetchAllStats(); // update counts
      setLoading(false);
    } catch (e) {
      setLoading(false);
      showToast("Failed to create quiz");
    }
  };
  const openEditQuiz = (quiz) => {
  console.log("Editing Quiz:", quiz);  // check
  setEditQuizData({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description
  });
  setShowQuizEdit(true); 
};

   const updateQuiz = async () => {
  try {
    await axios.put(
      `http://localhost:5000/admin/update-quiz/${editQuizData.id}`,
      editQuizData,
      authHeader
    );

    showToast("Quiz updated");
    setShowQuizEdit(false);
    fetchQuizzes();
  } catch (err) {
    showToast("Update failed");
  }
};


  const addQuestion = async () => {
    if (!createdQuizId) return showToast("Create a quiz first");
    try {
      setLoading(true);
      await axios.post(`http://localhost:5000/admin/quiz/${createdQuizId}/question`, q, authHeader);
      showToast("Question added");
      // clear question form
      setQ({
        question_text: "",
        option_a: "",
        option_b: "",
        option_c: "",
        option_d: "",
        correct: "A",
      });
      setLoading(false);
    } catch (e) {
      setLoading(false);
      showToast("Failed to add question");
    }
  };

  const updateUser = async () => {
  try {
    await axios.put(
      `http://localhost:5000/admin/update-user/${editUser.id}`,
      editForm,
      authHeader
    );
    showToast("User updated");
    closeEditUser();
    fetchStudents();
  } catch (e) {
    showToast("Failed to update user");
  }
};
const updateAttempt = async () => {
  try {
    await axios.put(
      `http://localhost:5000/admin/update-attempt/${editAttempt.id}`,
      attemptForm,
      authHeader
    );

    showToast("Attempt updated successfully");

    closeEditAttempt();
    fetchAttempts();
  } catch (err) {
    showToast("Failed to update attempt");
  }
};
const deleteAttempt = async (id) => {
  try {
    await axios.delete(`http://localhost:5000/admin/delete-attempt/${id}`, {
      headers: {
        Authorization: "Bearer " + token,
      },
    });

    showToast("Attempt deleted");
    fetchAttempts(); // refresh after delete
  } catch (err) {
    console.log(err);
    showToast("Failed to delete attempt");
  }
};



  // DELETE endpoints — ensure your backend implements these paths
  const deleteUser = async (id) => {
    if (!confirm("Delete user? This cannot be undone.")) return;
    try {
      await axios.delete(`http://localhost:5000/admin/delete-user/${id}`, authHeader);
      showToast("User deleted");
      fetchStudents();
      fetchAllStats();
    } catch (e) {
      showToast("Delete failed");
    }
  };

  const deleteQuiz = async (id) => {
    if (!confirm("Delete quiz and its questions?")) return;
    try {
      await axios.delete(`http://localhost:5000/admin/delete-quiz/${id}`, authHeader);
      showToast("Quiz deleted");
      fetchQuizzes();
      fetchAllStats();
    } catch (e) {
      showToast("Delete failed");
    }
  };

  const deleteQuestion = async (id) => {
    if (!confirm("Delete question?")) return;
    try {
      await axios.delete(`http://localhost:5000/admin/delete-question/${id}`, authHeader);
      showToast("Question deleted");
      // refresh currently-loaded questions (if any)
      // find quiz id from questions list (if present) — best to reload quiz questions if you loaded them
      setQuestions((prev) => prev.filter((x) => x.id !== id));
    } catch (e) {
      showToast("Delete failed");
    }
  };

  // helper show toast
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  // ---------- RENDER ----------
  return (
    <div className="min-h-screen bg-[#0f1724] text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = "/login";
              }}
              className="bg-pink-600 px-4 py-2 rounded-md font-semibold"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-[#1f2937] p-6 rounded-xl flex items-center justify-between border border-white/6">
            <div>
              <p className="text-sm text-gray-300">Total Users</p>
              <p className="text-2xl font-bold">{stats.students}</p>
            </div>
            <Users className="text-pink-400" size={36} />
          </div>

          <div className="bg-[#1f2937] p-6 rounded-xl flex items-center justify-between border border-white/6">
            <div>
              <p className="text-sm text-gray-300">Quizzes</p>
              <p className="text-2xl font-bold">{stats.quizzes}</p>
            </div>
            <PlusCircle className="text-green-400" size={36} />
          </div>

          <div className="bg-[#1f2937] p-6 rounded-xl flex items-center justify-between border border-white/6">
            <div>
              <p className="text-sm text-gray-300">Attempts</p>
              <p className="text-2xl font-bold">{stats.attempts}</p>
            </div>
            <BarChart2 className="text-yellow-400" size={36} />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-6">
          {[
            { id: "users", label: "Users" },
            { id: "attempts", label: "Attempts" },
            { id: "quizzes", label: "Quizzes" },
            { id: "create-quiz", label: "Add Quiz" },
            { id: "add-questions", label: "Questions" },
            { id: "chart", label: "Chart" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-md font-medium ${
                tab === t.id
                  ? "bg-pink-600 text-white"
                  : "bg-[#111827] text-gray-300 hover:bg-[#111827]/80"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content area */}
        <div className="bg-[#0b1220] p-6 rounded-xl border border-white/6">
          {loading && <div className="text-sm text-gray-400 mb-4">Loading...</div>}

          {/* USERS TAB */}
          {tab === "users" && (
            <>
              <h2 className="text-xl font-semibold mb-4">Registered Users</h2>
              <div className="overflow-auto">
                <table className="w-full text-left">
                  <thead className="text-sm text-gray-400 border-b border-gray-700">
                    <tr>
                      <th className="py-3">ID</th>
                      <th className="py-3">Name</th>
                      <th className="py-3">Email</th>
                      <th className="py-3">Role</th>
                      <th className="py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id} className="border-b border-gray-800 hover:bg-[#0f1724]/40">
                        <td className="py-4">{s.id}</td>
                        <td className="py-4">{s.name}</td>
                        <td className="py-4">{s.email}</td>
                        <td className="py-4">{s.role}</td>
                        <td className="py-4">
                          <button
                            onClick={() => deleteUser(s.id)}
                            className="bg-pink-500 px-3 py-1 rounded-md inline-flex items-center gap-2"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                          <button
                            onClick={() => openEditUser(s)}
                            className="bg-blue-500 px-3 py-1 rounded-md inline-flex items-center gap-2 mr-2"
                            >
                             <Edit3 size={14} /> Edit
                            </button>

                        </td>
                      </tr>
                    ))}
                    {students.length === 0 && (
                      <tr>
                        <td colSpan="5" className="py-6 text-center text-gray-500">
                          No students found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ATTEMPTS TAB */}
          {tab === "attempts" && (
            <>
              <h2 className="text-xl font-semibold mb-4">Attempts History</h2>
              <div className="overflow-auto">
                <table className="w-full text-left">
  <thead className="text-sm text-gray-400 border-b border-gray-700">
    <tr>
      <th className="py-3">ID</th>
      <th className="py-3">Student</th>
      <th className="py-3">Quiz</th>
      <th className="py-3">Score</th>
      <th className="py-3">Total</th>
      <th className="py-3">Date</th>
      <th className="py-3">Action</th>
    </tr>
  </thead>

  <tbody>
    {attempts.map((a) => (
      <tr key={a.id} className="border-b border-gray-800 hover:bg-[#0f1724]/40">
        <td className="py-4">{a.id}</td>
        <td className="py-4">{a.student}</td>
        <td className="py-4">{a.quiz}</td>
        <td className="py-4">{a.score}</td>
        <td className="py-4">{a.total}</td>
        <td className="py-4">{new Date(a.created_at).toLocaleString()}</td>

       <td className="py-4 ">
<div className="flex gap-2">
  {/* EDIT BUTTON */}
  <button
    onClick={() => openEditAttempt(a)}
    className="bg-blue-500 px-3 py-1 rounded-md inline-flex items-center gap-2"
  >
    <Edit3 size={14} /> Edit
  </button>

  {/* DELETE BUTTON */}
  <button
    onClick={() => deleteAttempt(a.id)}
    className="bg-pink-600 px-3 py-1 rounded-md inline-flex items-center gap-2"
  >
    <Trash2 size={14} /> Delete
  </button>
</div>
</td>

      </tr>
    ))}

    {attempts.length === 0 && (
      <tr>
        <td colSpan="7" className="py-6 text-center text-gray-500">
          No attempts yet
        </td>
      </tr>
    )}
  </tbody>
</table>

              </div>
            </>
          )}

          {/* QUIZZES TAB */}
          {tab === "quizzes" && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold mb-4">Quizzes</h2>
                <div>
                  <button
                    onClick={() => {
                      setTab("create-quiz");
                    }}
                    className="bg-pink-600 px-4 py-2 rounded-md font-medium"
                  >
                    <PlusCircle size={16} className="inline mr-2" /> New Quiz
                  </button>
                </div>
              </div>

              <div className="overflow-auto">
                <table className="w-full text-left">
                  <thead className="text-sm text-gray-400 border-b border-gray-700">
                    <tr>
                      <th className="py-3">ID</th>
                      <th className="py-3">Title</th>
                      <th className="py-3">Description</th>
                      <th className="py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizzes.map((qz) => (
                      <tr key={qz.id} className="border-b border-gray-800 hover:bg-[#0f1724]/40">
                        <td className="py-4">{qz.id}</td>
                        <td className="py-4">{qz.title}</td>
                        <td className="py-4">{qz.description}</td>
                        <td className="py-4">
                          <button
                            onClick={() => {
                              // load questions for this quiz and switch to Questions tab
                              fetchQuestionsForQuiz(qz.id);
                              setCreatedQuizId(qz.id);
                              setTab("add-questions");
                            }}
                            className="mr-2 bg-[#111827] px-3 py-1 rounded-md"
                          >
                            <ListChecks size={14} /> Questions
                          </button>

                          <button
                            onClick={() => deleteQuiz(qz.id)}
                            className="bg-pink-500 px-3 py-1 rounded-md inline-flex items-center gap-2"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                            <button
                          onClick={() => openEditQuiz(qz)}
                        className="bg-blue-500 px-3 py-1 rounded-md inline-flex items-center gap-2"
                               >
                          <Edit3 size={14} /> Edit
                            </button>
                        </td>
                      </tr>
                    ))}
                    {quizzes.length === 0 && (
                      <tr>
                        <td colSpan="4" className="py-6 text-center text-gray-500">
                          No quizzes yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* CREATE QUIZ TAB */}
          {tab === "create-quiz" && (
            <>
              <h2 className="text-xl font-semibold mb-4">Create New Quiz</h2>
              <div className="max-w-xl">
                <input
                  value={quizForm.title}
                  onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                  className="w-full mb-3 p-3 rounded-md bg-[#0b1220] border border-gray-700"
                  placeholder="Quiz Title"
                />
                <textarea
                  value={quizForm.description}
                  onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                  rows={4}
                  className="w-full mb-3 p-3 rounded-md bg-[#0b1220] border border-gray-700"
                  placeholder="Description"
                />
                <div className="flex gap-3">
                  <button onClick={createQuiz} className="bg-pink-600 px-4 py-2 rounded-md">
                    Save & Add Questions
                  </button>

                  <button
                    onClick={() => {
                      setQuizForm({ title: "", description: "" });
                    }}
                    className="bg-gray-700 px-4 py-2 rounded-md"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ADD QUESTIONS TAB */}
          {tab === "add-questions" && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Add Questions {createdQuizId ? `— Quiz #${createdQuizId}` : ""}</h2>
                <div className="text-sm text-gray-400">Tip: click a quiz's "Questions" button to load its questions here</div>
              </div>

              <div className="max-w-xl">
                <input
                  value={q.question_text}
                  onChange={(e) => setQ({ ...q, question_text: e.target.value })}
                  className="w-full mb-3 p-3 rounded-md bg-[#0b1220] border border-gray-700"
                  placeholder="Question text"
                />

                <input value={q.option_a} onChange={(e) => setQ({ ...q, option_a: e.target.value })} placeholder="Option A" className="w-full mb-2 p-3 rounded-md bg-[#0b1220] border border-gray-700" />
                <input value={q.option_b} onChange={(e) => setQ({ ...q, option_b: e.target.value })} placeholder="Option B" className="w-full mb-2 p-3 rounded-md bg-[#0b1220] border border-gray-700" />
                <input value={q.option_c} onChange={(e) => setQ({ ...q, option_c: e.target.value })} placeholder="Option C" className="w-full mb-2 p-3 rounded-md bg-[#0b1220] border border-gray-700" />
                <input value={q.option_d} onChange={(e) => setQ({ ...q, option_d: e.target.value })} placeholder="Option D" className="w-full mb-2 p-3 rounded-md bg-[#0b1220] border border-gray-700" />

                <select value={q.correct} onChange={(e) => setQ({ ...q, correct: e.target.value })} className="w-full mb-3 p-3 rounded-md bg-[#0b1220] border border-gray-700">
                  <option value="A">Correct: A</option>
                  <option value="B">Correct: B</option>
                  <option value="C">Correct: C</option>
                  <option value="D">Correct: D</option>
                </select>

                <div className="flex gap-3">
                  <button onClick={addQuestion} className="bg-pink-600 px-4 py-2 rounded-md">Add Question</button>
                  <button onClick={() => setQ({ question_text: "", option_a: "", option_b: "", option_c: "", option_d: "", correct: "A" })} className="bg-gray-700 px-4 py-2 rounded-md">Reset</button>
                </div>

                {/* Loaded questions list */}
                {questions.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold mb-3">Loaded Questions</h3>
                    <ul className="space-y-3">
                      {questions.map((qq) => (
                        <li key={qq.id} className="bg-[#0b1220] p-3 rounded-md flex justify-between items-start border border-gray-800">
                          <div>
                            <div className="font-medium">{qq.question}</div>
                            <div className="text-sm text-gray-400 mt-1">A: {qq.a} • B: {qq.b} • C: {qq.c} • D: {qq.d}</div>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => deleteQuestion(qq.id)} className="bg-red-500 px-2 py-1 rounded-md inline-flex items-center gap-2"><Trash2 size={14} />Delete</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}


          {/* CHART TAB */}
          {tab === "chart" && (
            <>
              <h2 className="text-xl font-semibold mb-4">Attempts by Quiz</h2>
              {chartData.length === 0 ? (
                <div className="text-gray-400">No chart data yet (attempts will populate automatically).</div>
              ) : (
                <div style={{ width: "100%", height: 320 }}>
                  <ResponsiveContainer>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="quiz" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="attempts" fill="#FB7185" radius={[6,6,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}
        </div>

        {/* small footer + loading */}
        <div className="mt-6 text-sm text-gray-400">
          {loading ? "Working..." : "Dashboard updated"}
        </div>

        {/* toast */}
        {toast && (
          <div className="fixed right-6 bottom-6 bg-black/80 text-white px-4 py-2 rounded-md shadow-lg">
            {toast}
          </div>
        )}



        {editUser && (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
    <div className="bg-[#0f1724] p-6 rounded-xl w-full max-w-md border border-gray-700">
      <h2 className="text-xl font-bold mb-4">Edit User</h2>

      <input
        value={editForm.name}
        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
        className="w-full mb-3 p-3 bg-[#111827] border border-gray-600 rounded-md"
        placeholder="Name"
      />

      <input
        value={editForm.email}
        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
        className="w-full mb-3 p-3 bg-[#111827] border border-gray-600 rounded-md"
        placeholder="Email"
      />

      <select
        value={editForm.role}
        onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
        className="w-full mb-4 p-3 bg-[#111827] border border-gray-600 rounded-md"
      >
        <option value="student">Student</option>
        <option value="admin">Admin</option>
      </select>

      <div className="flex justify-end gap-3">
        <button
          onClick={closeEditUser}
          className="bg-gray-700 px-4 py-2 rounded-md"
        >
          Cancel
        </button>

        <button
          onClick={updateUser}
          className="bg-pink-600 px-4 py-2 rounded-md"
        >
          Update
        </button>
      </div>
    </div>
  </div>
)}
{editAttempt && (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
    <div className="bg-[#0f1724] p-6 rounded-xl w-full max-w-md border border-gray-700">

      <h2 className="text-xl font-bold mb-4">Edit Attempt</h2>

      <input
        value={attemptForm.score}
        onChange={(e) => setAttemptForm({ ...attemptForm, score: e.target.value })}
        className="w-full mb-3 p-3 bg-[#111827] border border-gray-600 rounded-md"
        placeholder="Score"
        type="number"
      />

      <input
        value={attemptForm.total}
        onChange={(e) => setAttemptForm({ ...attemptForm, total: e.target.value })}
        className="w-full mb-4 p-3 bg-[#111827] border border-gray-600 rounded-md"
        placeholder="Total"
        type="number"
      />

      <div className="flex justify-end gap-3">
        <button
          onClick={closeEditAttempt}
          className="bg-gray-700 px-4 py-2 rounded-md"
        >
          Cancel
        </button>

        <button
          onClick={updateAttempt}
          className="bg-pink-600 px-4 py-2 rounded-md"
        >
          Update
        </button>
      </div>

    </div>
  </div>
)}
{showQuizEdit && (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
    <div className="bg-[#0f1724] p-6 rounded-xl w-full max-w-md border border-gray-700">

      <h2 className="text-xl font-bold mb-4">Edit Quiz</h2>

      <input
        value={editQuizData.title}
        onChange={(e) => setEditQuizData({ ...editQuizData, title: e.target.value })}
        className="w-full mb-3 p-3 bg-[#111827] border border-gray-600 rounded-md"
        placeholder="Quiz Title"
      />

      <textarea
        value={editQuizData.description}
        onChange={(e) =>
          setEditQuizData({ ...editQuizData, description: e.target.value })
        }
        className="w-full mb-4 p-3 bg-[#111827] border border-gray-600 rounded-md"
        rows={4}
        placeholder="Description"
      />

      <div className="flex justify-end gap-3">
        <button
          onClick={() => setShowQuizEdit(false)}
          className="bg-gray-700 px-4 py-2 rounded-md"
        >
          Cancel
        </button>

        <button
          onClick={updateQuiz}
          className="bg-pink-600 px-4 py-2 rounded-md"
        >
          Update
        </button>
      </div>

    </div>
  </div>
)}


      </div>
    </div>
  );
}
