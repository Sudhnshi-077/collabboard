const express = require('express')
const router = express.Router()
const List = require('../models/List')
const authMiddleware = require('../middleware/auth')

router.use(authMiddleware)

router.get('/board/:boardId',async (req,res) =>{
    try {
        const lists = await List.find({ board: req.params.boardId}).sort({order:1})
        res.json(lists) 
    } catch (err){
        res.status(500).json({ message:"Server error", error: err.message})
    }
})

router.post('/',async(req,res)=>{
    try{
        const {name,board,order} = req.body
        const list = await List.create({ name,board,order })
        res.status(201).json(list)
    } catch(err){
        res.status(500).json({ message: 'Server error', error: err.message})
    }
})

router.put('/:id', async(req,res)=>{
    try{
        const list = await List.findByIdAndUpdate(req.params.is, req.body,{new:true})
        res.json(list)
    } catch(err){
        res.status(500).json({ message:'Server error', error: err.message})
    }
})

router.delete('/:id', async(req,res)=>{
    try{
        await List.findByIdAndDelete(req.params.id)
        res.json({ message:'List deleted'})
    } catch(err){
        res.status(500).json({ message: 'Server error', error: err.message})
    }
})

module.exports = router