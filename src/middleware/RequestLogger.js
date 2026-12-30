const { randomUUID } = require("crypto");
const RequestLog = require("../Models/logs");

const requestLogger = (req, res, next) => {
    const startTime = Date.now();
    req.requestId = randomUUID();

    res.on("finish", async () => {
        try {
            await RequestLog.create({
                requestId: req.requestId,
                sourceId: req.source?._id || null,
                sourceName: req.source?.name || "Unknown",
                outcome: res.locals.outcome || "failed",
                statusCode: res.statusCode,
                durationMs: Date.now() - startTime,
                crmRecordId: res.locals.crmRecordId || null,
                error: res.locals.error || null,
            });
        } catch (error) {
            console.error("Request logging failed:", error.message);
        }
    });

    next();
};

module.exports = requestLogger;