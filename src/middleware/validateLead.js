const { parsePhoneNumberWithError } = require("libphonenumber-js");

const fail = (res, message) => res.status(400).json({ success: false, message });

const validateLead = (req, res, next) => {
    const { name, email, phone, message, consent } = req.body || {};

    if (!name || !phone || !message || consent === undefined) {
        return fail(res, "Required fields are missing");
    }
    if (typeof name !== "string" || name.trim().length < 2) {
        return fail(res, "Invalid name");
    }
    if (email && (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
        return fail(res, "Invalid email");
    }
    if (typeof phone !== "string" || !/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
        return fail(res, "Invalid phone number");
    }
    if (consent !== true) {
        return fail(res, "Consent is required");
    }

    try {
        const parsed = parsePhoneNumberWithError(phone, process.env.COUNTRY);
        if (!parsed.isValid()) return fail(res, "Invalid phone number");
        req.body.phone = parsed.number; // E.164
    } catch (error) {
        return fail(res, "Invalid phone number");
    }

    next();
};

module.exports = validateLead;