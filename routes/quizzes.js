const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const router = express.Router();

// Dummy database
let quizzes = [
  {
    id: 1,
    name: 'Quiz Pengenalan Informatika',
    materialId: 1,
    questions: [
      {
        id: 1,
        question: 'Apa itu informatika?',
        options: ['A. Ilmu komputer', 'B. Ilmu matematika', 'C. Ilmu fisika', 'D. Ilmu biologi'],
        correctAnswer: 'A'
      }
    ],
    duration: 15,
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Quiz HTML Dasar',
    materialId: 2,
    questions: [
      {
        id: 1,
        question: 'Tag HTML apa yang digunakan untuk heading?',
        options: ['A. <div>', 'B. <h1>', 'C. <p>', 'D. <span>'],
        correctAnswer: 'B'
      }
    ],
    duration: 20,
    createdAt: new Date().toISOString()
  }
];

// Get all quizzes
router.get('/', (req, res) => {
  try {
    res.json({ quizzes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get quiz by ID
router.get('/:id', (req, res) => {
  try {
    const quiz = quizzes.find(q => q.id === parseInt(req.params.id));

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create quiz (admin only)
router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const { name, materialId, questions, duration } = req.body;

    if (!name || !materialId || !duration) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    const newQuiz = {
      id: Math.max(...quizzes.map(q => q.id), 0) + 1,
      name,
      materialId,
      questions: questions || [],
      duration,
      createdAt: new Date().toISOString()
    };

    quizzes.push(newQuiz);

    res.status(201).json({
      message: 'Quiz created successfully',
      quiz: newQuiz
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update quiz (admin only)
router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const quiz = quizzes.find(q => q.id === parseInt(req.params.id));

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    if (req.body.name) quiz.name = req.body.name;
    if (req.body.materialId) quiz.materialId = req.body.materialId;
    if (req.body.questions) quiz.questions = req.body.questions;
    if (req.body.duration) quiz.duration = req.body.duration;

    res.json({
      message: 'Quiz updated successfully',
      quiz
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete quiz (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const index = quizzes.findIndex(q => q.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const deletedQuiz = quizzes.splice(index, 1);

    res.json({
      message: 'Quiz deleted successfully',
      quiz: deletedQuiz[0]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
