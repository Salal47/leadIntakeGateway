const express = require("express");
const { LeadController } = require("../Controllers/leadController");
const authenticateSource = require("../middleware/authenticateSource");
const validateLead = require("../middleware/validateLead");
const checkIdempotency = require("../middleware/IdempotencyCheck");
const requestLogger = require("../middleware/RequestLogger");

const router = express.Router();

router.post(
    "/upsert",
    requestLogger,
    authenticateSource,
    validateLead,
    checkIdempotency,
    LeadController
);

module.exports = router;