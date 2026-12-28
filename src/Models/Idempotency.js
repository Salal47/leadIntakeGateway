const mongoose = require("mongoose");

const idempotencySchema = new mongoose.Schema(
    {
        source: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Source",
            required: true
        },

        key: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["processing", "completed"],
            default: "processing"
        },

        responseCode: {
            type: Number
        },

        responseBody: {
            type: mongoose.Schema.Types.Mixed
        },

        expiresAt: {
            type: Date,
            required: true
        }
    },
    { timestamps: true }
);

idempotencySchema.index(
    { source: 1, key: 1 },
    { unique: true }
);

idempotencySchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

module.exports = mongoose.model("Idempotency", idempotencySchema);