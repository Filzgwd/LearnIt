const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const router = express.Router();

// Dummy database
let users = [
  {
    id: 1,
    namaLengkap: 'Administrator',
    email: 'admin@informatika.com',
    role: 'admin',
    tglDaftar: new Date().toISOString(),
    quizScores: {}
  },
  {
    id: 2,
    namaLengkap: 'Budi Santoso',
    email: 'budi@example.com',
    role: 'student',
    tglDaftar: new Date().toISOString(),
    quizScores: { 1: 85, 2: 90 }
  }
];

// Get all users (admin only)
router.get('/', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const usersData = users.map(u => {
      const { password, ...userWithoutPassword } = u;
      return userWithoutPassword;
    });
    res.json({ users: usersData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user by ID
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const user = users.find(u => u.id === parseInt(req.params.id));

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Users can only see their own data (except admins)
    if (req.user.role !== 'admin' && req.user.id !== user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user profile
router.put('/:id', authMiddleware, (req, res) => {
  try {
    const user = users.find(u => u.id === parseInt(req.params.id));

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Users can only update their own data
    if (req.user.id !== user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.body.namaLengkap) user.namaLengkap = req.body.namaLengkap;

    res.json({
      message: 'User updated successfully',
      user: { id: user.id, namaLengkap: user.namaLengkap, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const index = users.findIndex(u => u.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ message: 'User not found' });
    }

    const deletedUser = users.splice(index, 1);
    res.json({ message: 'User deleted successfully', user: deletedUser[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
