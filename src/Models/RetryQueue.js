const mongoose = require("mongoose");

const retryQueueSchema = new mongoose.Schema(
    {
        lead: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Lead",
            required: true
        },

        payload: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },

        email: {
            type: String,
        },
        Phone:{
            type: String,
        },

        status: {
            type: String,
            enum: ["waiting", "processing", "failed", "dead", "completed"],
            default: "waiting"
        },

        attempts: {
            type: Number,
            default: 0
        },

        maxAttempts: {
            type: Number,
            default: 5
        },

        nextAttemptAt: {
            type: Date,
            default: Date.now
        },

        lastError: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

retryQueueSchema.index({ status: 1, nextAttemptAt: 1 });

module.exports = mongoose.model("RetryQueue", retryQueueSchema);