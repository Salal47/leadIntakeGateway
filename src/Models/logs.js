const mongoose = require("mongoose");

const requestLogSchema = new mongoose.Schema(
    {
        requestId: {
            type: String,
            required: true,
            unique: true
        },

        source: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Source"
        },

        outcome: {
            type: String,
            enum: ["created", "updated", "queued", "failed", "rejected", "success"],
            required: true
        },

        duration: {
            type: Number
        },

        crmRecordId: {
            type: String,
            default: null
        },

        error: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("RequestLog", requestLogSchema);