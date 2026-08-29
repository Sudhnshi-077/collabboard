const mg = require('mongoose')

const lsc = new mg.Schema({
    name: {
        type: String,
        required: true
    },
    board: {
        type: mg.Schema.Types.ObjectId,
        ref: 'Board',
        required: true
    },
    order:{
        type: Number,
        required: true
    },
}, { timestamps: true })

module.exports = mg.model('List', lsc)