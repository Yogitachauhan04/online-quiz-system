const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');


// LIST ALL QUIZZES
router.get('/', auth, async (req,res)=>{
const [rows] = await pool.query('SELECT * FROM quizzes');
res.json(rows);
});


// GET QUESTIONS
router.get('/:quizId/questions', auth, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT 
       id,
       question_text AS question,
       option_a AS a,
       option_b AS b,
       option_c AS c,
       option_d AS d,
       correct
     FROM questions 
     WHERE quiz_id=?`,
    [req.params.quizId]
  );

  res.json(rows);
});
;


// SUBMIT QUIZ
router.post('/:quizId/submit', auth, async (req,res)=>{
const { answers } = req.body; // {1:'A', 2:'C'}
const quizId = req.params.quizId;
const userId = req.user.id;


const [questions] = await pool.query('SELECT id, correct FROM questions WHERE quiz_id=?',[quizId]);


let score = 0;
questions.forEach(q => {
if (answers[q.id] === q.correct) score++;
});


const total = questions.length;


const [result] = await pool.query(
'INSERT INTO attempts (user_id,quiz_id,score,total) VALUES (?,?,?,?)',
[userId,quizId,score,total]
);


const attempt_id = result.insertId;


for (let q of questions) {
await pool.query(
'INSERT INTO attempt_answers (attempt_id,question_id,selected,is_correct) VALUES (?,?,?,?)',
[attempt_id, q.id, answers[q.id] || null, answers[q.id] === q.correct]
);
}


res.json({ score, total });
});


module.exports = router;