const express = require('express')
const mg = require("mongoose")
const cors = require("cors")
require('dotenv').config()
const authRoutes = require('./routes/auth');
const boardRoutes = require('./routes/boards')
const listRoutes = require('./routes/lists')
const cardRoutes = require('./routes/cards')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api/auth', authRoutes);
app.use('/api/boards',boardRoutes)
app.use('/api/lists', listRoutes)
app.use('/api/cards', cardRoutes)

app.get('/',(req,res) => {
    res.send("CollabBoard API is running")
})

mg.connect(process.env.MONGO_URI)
.then(()=> console.log("MongoDB Connected"))
.catch((err)=> console.log('MongoDB connection error:', err))

const PORT = process.env.PORT || 5000
app.listen(PORT, ()=>{
    console.log(`Server running on port ${PORT}`)
})