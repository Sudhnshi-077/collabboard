const mg = require("mongoose")

const checklistItemSchema = new mg.Schema({
  text: { type: String, required: true },
  done: { type: Boolean, default: false },
})

const csc = new mg.Schema({
    title:{
        type:String,
        required:true
    },
    checklist: {
        type: [checklistItemSchema],
        default: [],
    },
    description:{
        type:String,
        default:''
    },
    links: {
        type: [String],
        default: [],
    },
    list:{
        type: mg.Schema.Types.ObjectId,
        ref:"List",
        required:true
    },
    order:{
        type: Number,
        required: true
    },
}, { timestamps: true })

module.exports = mg.model('Card',csc)