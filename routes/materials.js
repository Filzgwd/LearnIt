const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const router = express.Router();

// Dummy database
let materials = [
  {
    id: 1,
    name: 'Pengenalan Informatika',
    topic: 'Dasar',
    desc: 'Materi dasar tentang informatika dan perkembangannya',
    content: 'Informatika adalah ilmu yang mempelajari...',
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    name: 'HTML Dasar',
    topic: 'Web',
    desc: 'Belajar HTML dari nol hingga mahir',
    content: 'HTML adalah bahasa markup untuk membuat halaman web...',
    createdAt: new Date().toISOString()
  }
];

// Get all materials
router.get('/', (req, res) => {
  try {
    res.json({ materials });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get material by ID
router.get('/:id', (req, res) => {
  try {
    const material = materials.find(m => m.id === parseInt(req.params.id));

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    res.json(material);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create material (admin only)
router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const { name, topic, desc, content } = req.body;

    if (!name || !topic || !desc) {
      return res.status(400).json({ message: 'Name, topic, and desc are required' });
    }

    const newMaterial = {
      id: Math.max(...materials.map(m => m.id), 0) + 1,
      name,
      topic,
      desc,
      content: content || '',
      createdAt: new Date().toISOString()
    };

    materials.push(newMaterial);

    res.status(201).json({
      message: 'Material created successfully',
      material: newMaterial
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update material (admin only)
router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const material = materials.find(m => m.id === parseInt(req.params.id));

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    if (req.body.name) material.name = req.body.name;
    if (req.body.topic) material.topic = req.body.topic;
    if (req.body.desc) material.desc = req.body.desc;
    if (req.body.content) material.content = req.body.content;

    res.json({
      message: 'Material updated successfully',
      material
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete material (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const index = materials.findIndex(m => m.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ message: 'Material not found' });
    }

    const deletedMaterial = materials.splice(index, 1);

    res.json({
      message: 'Material deleted successfully',
      material: deletedMaterial[0]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
