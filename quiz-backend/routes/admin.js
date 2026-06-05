const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// ADMIN CHECK
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin')
    return res.json({ message: 'Admin only' });
  next();
};

// CREATE QUIZ
router.post('/quiz', auth, adminOnly, async (req, res) => {
  const { title, description } = req.body;

  const [r] = await pool.query(
    'INSERT INTO quizzes (title, description) VALUES (?, ?)',
    [title, description]
  );

  res.json({ id: r.insertId });
});

// ADD QUESTION
router.post('/quiz/:id/question', auth, adminOnly, async (req, res) => {
  const { question_text, option_a, option_b, option_c, option_d, correct } = req.body;

  await pool.query(
    `INSERT INTO questions 
      (quiz_id, question_text, option_a, option_b, option_c, option_d, correct) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      req.params.id,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct,
    ]
  );

  res.json({ message: 'Question added' });
});

// DASHBOARD STATS
router.get('/stats', auth, adminOnly, async (req, res) => {
  const [[students]] = await pool.query(
    "SELECT COUNT(*) AS total FROM users WHERE role='student'"
  );

  const [[quizzes]] = await pool.query("SELECT COUNT(*) AS total FROM quizzes");
  const [[attempts]] = await pool.query("SELECT COUNT(*) AS total FROM attempts");

  const [recent_logins] = await pool.query(
    `SELECT id, name, email, last_login 
     FROM users 
     WHERE role='student' 
     ORDER BY last_login DESC 
     LIMIT 5`
  );

  res.json({
    students: students.total,
    quizzes: quizzes.total,
    attempts: attempts.total,
    recent_logins,
  });
});

// STUDENTS LIST
router.get('/students', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, role, last_login 
     FROM users 
     WHERE role='student'
     ORDER BY id DESC`
  );

  res.json(rows);
});

// QUIZZES LIST
router.get('/quizzes', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, title, description 
     FROM quizzes 
     ORDER BY id DESC`
  );
  res.json(rows);
});

// ATTEMPTS LIST
router.get('/attempts', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT a.id, u.name AS student, q.title AS quiz, a.score, a.total, a.created_at 
     FROM attempts a
     JOIN users u ON u.id = a.user_id
     JOIN quizzes q ON q.id = a.quiz_id
     ORDER BY a.created_at DESC`
  );
  res.json(rows);
});

// STUDENT DETAIL
router.get('/student/:id', auth, adminOnly, async (req, res) => {
  const studentId = req.params.id;

  const [[user]] = await pool.query(
    `SELECT id, name, email, last_login 
     FROM users 
     WHERE id = ?`,
    [studentId]
  );

  const [attempts] = await pool.query(
    `SELECT a.id, q.title, a.score, a.total, a.created_at 
     FROM attempts a
     JOIN quizzes q ON q.id = a.quiz_id
     WHERE a.user_id = ?
     ORDER BY a.created_at DESC`,
    [studentId]
  );

  res.json({
    user,
    attempts,
    total_attempts: attempts.length,
  });
});

// DELETE USER
router.delete("/delete-user/:id", auth, adminOnly, async (req, res) => {
  await pool.query("DELETE FROM users WHERE id = ?", [req.params.id]);
  res.json({ success: true, message: "User deleted successfully" });
});

// DELETE QUIZ
router.delete("/delete-quiz/:id", auth, adminOnly, async (req, res) => {
  const quizId = req.params.id;

  await pool.query("DELETE FROM questions WHERE quiz_id = ?", [quizId]);
  await pool.query("DELETE FROM quizzes WHERE id = ?", [quizId]);

  res.json({ success: true, message: "Quiz & its questions deleted" });
});

// DELETE QUESTION
router.delete("/delete-question/:id", auth, adminOnly, async (req, res) => {
  await pool.query("DELETE FROM questions WHERE id = ?", [req.params.id]);
  res.json({ success: true, message: "Question deleted successfully" });
});

// UPDATE USER
router.put("/update-user/:id", auth, adminOnly, async (req, res) => {
  const { name, email, role } = req.body;

  await pool.query(
    "UPDATE users SET name=?, email=?, role=? WHERE id=?",
    [name, email, role, req.params.id]
  );

  res.json({ success: true, message: "User updated successfully" });
});

// UPDATE ATTEMPT
router.put("/update-attempt/:id", auth, adminOnly, async (req, res) => {
  const { score, total } = req.body;

  await pool.query(
    "UPDATE attempts SET score=?, total=? WHERE id=?",
    [score, total, req.params.id]
  );

  res.json({ success: true, message: "Attempt updated" });
});

// DELETE ATTEMPT
router.delete("/delete-attempt/:id", auth, adminOnly, async (req, res) => {
  const attemptId = req.params.id;

  try {
    // 1️⃣ pehle attempt_answers delete karo
    await pool.query("DELETE FROM attempt_answers WHERE attempt_id = ?", [attemptId]);

    // 2️⃣ fir attempt delete karo
    await pool.query("DELETE FROM attempts WHERE id = ?", [attemptId]);

    res.json({ success: true, message: "Attempt deleted successfully" });

  } catch (err) {
    console.error("DELETE ATTEMPT ERROR:", err);
    res.status(500).json({ error: "Failed to delete attempt" });
  }
});




// UPDATE QUIZ
router.put("/update-quiz/:id", auth, adminOnly, async (req, res) => {
  const { title, description } = req.body;

  const [result] = await pool.query(
    "UPDATE quizzes SET title=?, description=? WHERE id=?",
    [title, description, req.params.id]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  res.json({ success: true, message: "Quiz updated successfully" });
});

module.exports = router;

