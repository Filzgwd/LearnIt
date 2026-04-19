const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const router = express.Router();

// Dummy database (in production use real database)
let users = [
  {
    id: 1,
    namaLengkap: 'Administrator',
    email: 'admin@informatika.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    tglDaftar: new Date().toISOString(),
    quizScores: {}
  },
  {
    id: 2,
    namaLengkap: 'Budi Santoso',
    email: 'budi@example.com',
    password: bcrypt.hashSync('password123', 10),
    role: 'student',
    tglDaftar: new Date().toISOString(),
    quizScores: {}
  }
];

// Register
router.post('/register', (req, res) => {
  try {
    const { namaLengkap, email, password } = req.body;

    if (!namaLengkap || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (users.some(u => u.email === email)) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const newUser = {
      id: users.length + 1,
      namaLengkap,
      email,
      password: bcrypt.hashSync(password, 10),
      role: 'student',
      tglDaftar: new Date().toISOString(),
      quizScores: {}
    };

    users.push(newUser);

    res.status(201).json({
      message: 'Registration successful',
      user: { id: newUser.id, namaLengkap, email, role: newUser.role }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = users.find(u => u.email === email);

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        namaLengkap: user.namaLengkap,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify Token
router.post('/verify', (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (error) {
    res.status(401).json({ valid: false, message: 'Invalid token' });
  }
});

module.exports = router;
