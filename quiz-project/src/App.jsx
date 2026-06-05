import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import StudentQuiz from "./pages/StudentQuiz";
import AdminDashboard from "./pages/AdminDashboard";
import Navbar from "./components/Navbar";
import PrivateRoute from "./utils/PrivateRoute";
import Home from "./pages/Home";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <div className="w-full ">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* STUDENT */}
          <Route
            path="/student/quiz"
            element={
              <PrivateRoute role="student">
                <StudentQuiz />
              </PrivateRoute>
            }
          />

          {/* ADMIN */}
          <Route
            path="/admin"
            element={
              <PrivateRoute role="admin">
                <AdminDashboard />
              </PrivateRoute>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
