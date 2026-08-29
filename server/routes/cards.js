const express = require('express')
const router = express.Router()
const Card = require('../models/Cards')
const authMiddleware = require('../middleware/auth')

router.use(authMiddleware)

router.get('/list/:listId', async (req, res) => {
    try {
        const cards = await Card.find({ list: req.params.listId }).sort({ order: 1 })
        res.json(cards)
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message })
    }
})

// CREATE a new card
router.post('/', async (req, res) => {
    try {
        const { title, description, list, order } = req.body
        const card = await Card.create({ title, description, list, order })
        res.status(201).json(card)
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message })
    }
})

// UPDATE a card (edit, or move to a different list/order for drag-and-drop)
router.put('/:id', async (req, res) => {
    try {
        const card = await Card.findByIdAndUpdate(req.params.id, req.body, { new: true })
        res.json(card)
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message })
    }
})

// DELETE a card
router.delete('/:id', async (req, res) => {
    try {
        await Card.findByIdAndDelete(req.params.id)
        res.json({ message: 'Card deleted' })
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message })
    }
})

module.exports = router