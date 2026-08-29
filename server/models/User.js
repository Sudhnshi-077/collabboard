const mg = require('mongoose')

const sc = new mg.Schema({
    username: {
        type:String,
        required: true,
        unique: true
    },
    email : {
        type: String,
        required : true,
        unique: true
    },
    password : {
        type: String,
        required: true
    },
},  { timesStamps : true})

module.exports = mg.model('User',sc)