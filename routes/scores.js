const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const router = express.Router();

// Dummy database
let scores = [
  {
    id: 1,
    userId: 2,
    quizId: 1,
    score: 85,
    totalQuestions: 10,
    answeredQuestions: 10,
    submittedAt: new Date().toISOString()
  },
  {
    id: 2,
    userId: 2,
    quizId: 2,
    score: 90,
    totalQuestions: 10,
    answeredQuestions: 10,
    submittedAt: new Date().toISOString()
  }
];

// Get all scores (admin only)
router.get('/', authMiddleware, adminMiddleware, (req, res) => {
  try {
    res.json({ scores });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user scores
router.get('/user/:userId', authMiddleware, (req, res) => {
  try {
    const userId = parseInt(req.params.userId);

    // Users can only see their own scores
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const userScores = scores.filter(s => s.userId === userId);
    res.json({ scores: userScores });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get score by ID
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const score = scores.find(s => s.id === parseInt(req.params.id));

    if (!score) {
      return res.status(404).json({ message: 'Score not found' });
    }

    // Users can only see their own scores
    if (req.user.role !== 'admin' && req.user.id !== score.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(score);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit quiz result (authenticated users)
router.post('/', authMiddleware, (req, res) => {
  try {
    const { quizId, score, totalQuestions, answeredQuestions } = req.body;

    if (quizId === undefined || score === undefined) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    const newScore = {
      id: Math.max(...scores.map(s => s.id), 0) + 1,
      userId: req.user.id,
      quizId,
      score,
      totalQuestions: totalQuestions || 10,
      answeredQuestions: answeredQuestions || totalQuestions || 10,
      submittedAt: new Date().toISOString()
    };

    scores.push(newScore);

    res.status(201).json({
      message: 'Score submitted successfully',
      score: newScore
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update score (admin only)
router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const score = scores.find(s => s.id === parseInt(req.params.id));

    if (!score) {
      return res.status(404).json({ message: 'Score not found' });
    }

    if (req.body.score !== undefined) score.score = req.body.score;
    if (req.body.totalQuestions) score.totalQuestions = req.body.totalQuestions;
    if (req.body.answeredQuestions) score.answeredQuestions = req.body.answeredQuestions;

    res.json({
      message: 'Score updated successfully',
      score
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete score (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const index = scores.findIndex(s => s.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ message: 'Score not found' });
    }

    const deletedScore = scores.splice(index, 1);

    res.json({
      message: 'Score deleted successfully',
      score: deletedScore[0]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
