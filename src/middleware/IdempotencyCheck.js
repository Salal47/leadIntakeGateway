const {
    getIdempotencyKey,
    CreateIdempotency,
    updateIdempotency,
    deleteIdempotency,
} = require("../Services/IdempotencyKey");

// must run after authenticateSource (needs req.source)
const checkIdempotency = async (req, res, next) => {
    try {
        const key = req.headers["idempotency-key"];
        if (!key) {
            return res.status(400).json({ success: false, message: "Idempotency-Key header is required" });
        }

        const sourceId = req.source._id;
        const inProgress = { success: false, message: "Request is already being processed" };

        const existing = await getIdempotencyKey(sourceId, key);
        if (existing) {
            if (existing.status === "processing") return res.status(409).json(inProgress);
            return res.status(existing.responseCode).json(existing.responseBody);
        }

        try {
            await CreateIdempotency(sourceId, key, "processing", 0, null);
        } catch (error) {
            if (error.code === 11000) return res.status(409).json(inProgress);
            throw error;
        }

        let body;
        const originalJson = res.json.bind(res);
        res.json = (data) => {
            body = data;
            return originalJson(data);
        };

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = checkIdempotency;