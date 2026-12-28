const mongoose = require("mongoose");

const sourceSchema = new mongoose.Schema({

    name:{
        type:String,
        required:true,
        trim:true
    },

    apiKeyHash:{
        type:String,
        required:true,
        unique: true
    },

    allowedOrigins:{
        type:[String],
        required:true,
    },

    isActive:{
        type: Boolean,
        default: true
    },

},
    {
        timestamps: true
    }

)

module.exports = mongoose.model("Source" , sourceSchema);