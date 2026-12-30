const Idempotency = require("../Models/Idempotency");

const DAY_MS = 24 * 60 * 60 * 1000;

const getIdempotencyKey = (source, key) =>
    Idempotency.findOne({ source, key, expiresAt: { $gt: new Date() } });

const CreateIdempotency = (source, key, status, responseCode, responseBody) =>
    Idempotency.create({
        source,
        key,
        status,
        responseCode,
        responseBody,
        expiresAt: new Date(Date.now() + DAY_MS),
    });

const updateIdempotency = (source, key, status, responseCode, responseBody) =>
    Idempotency.findOneAndUpdate(
        { source, key },
        { status, responseCode, responseBody },
        { new: true }
    );

const deleteIdempotency = (source, key) => Idempotency.deleteOne({ source, key });

module.exports = { getIdempotencyKey, CreateIdempotency, updateIdempotency, deleteIdempotency };
