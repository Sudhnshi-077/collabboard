const mg = require('mongoose')

const bsc = new mg.Schema({
    name: {
        type: String,
        required: true
    },
    owner: {
        type: mg.Schema.Types.ObjectId,
        ref : 'User',
        required: true
    },
}, { timestamps: true})

module.exports = mg.model('Board',bsc)