const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            lowercase: true,
            trim: true,
            default: null
        },

        normalizedPhone: {
            type: String,
            required: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        consent: {
            type: Boolean,
            required: true
        },

        source: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Source",
            required: true
        },

        utm: {
            source: String,
            medium: String,
            campaign: String,
            term: String,
            content: String
        },

        crmRecordId: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ["waiting", "failed", "dead"],
            default: "waiting"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Lead", leadSchema);