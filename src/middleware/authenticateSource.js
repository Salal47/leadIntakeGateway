
const crypto = require("crypto");
const Source = require("../Models/Source");

const authenticateSource = async (req, res, next) => {
    try {
        // 1. Get API key from request header
        const apiKey = req.headers["x-api-key"];

        if (!apiKey) {
            return res.status(401).json({
                success: false,
                message: "API key is required"
            });
        }

        // 2. Hash received API key
        const apiKeyHash = crypto
            .createHash("sha256")
            .update(apiKey)
            .digest("hex");

        // 3. Find source in database
        const source = await Source.findOne({
            apiKeyHash,
            isActive: true
        });

        if (!source) {
            return res.status(401).json({
                success: false,
                message: "Invalid API key"
            });
        }

        // 4. Check allowed origin
        const origin = req.headers.origin;

        if (!origin || !source.allowedOrigins.includes(origin)) {
            return res.status(403).json({
                success: false,
                message: "Origin not allowed"
            });
        }

        // 5. Attach source to request
        req.source = source;

        next();

    } catch (error) {
        next(error);
    }
};

module.exports = authenticateSource;
