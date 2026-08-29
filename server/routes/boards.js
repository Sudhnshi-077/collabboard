const express = require("express")
const router = express.Router()
const Board = require('../models/Board')
const authMiddleware = require('../middleware/auth')

router.use(authMiddleware)

// GET all boards for logged-in user
router.get('/', async (req, res) => {
  try {
    const boards = await Board.find({ owner: req.userId }).sort({ createdAt: 1 });
    res.json(boards);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET a single board
router.get('/:id', async (req, res) => {
  try {
    const board = await Board.findOne({ _id: req.params.id, owner: req.userId })
    if (!board) {
      return res.status(404).json({ message: 'Board not found' })
    }
    res.json(board)
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// CREATE a new board
router.post('/', async (req, res) => {
    try {
        const { name } = req.body
        const board = await Board.create({ name, owner: req.userId })
        res.status(201).json(board)
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message })
    }
})

router.delete('/:id', async (req, res) => {
  try {
    const board = await Board.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    res.json({ message: 'Board deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;