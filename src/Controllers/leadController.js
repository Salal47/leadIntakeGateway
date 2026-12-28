
const Lead = require("../models/Lead");

const createLead = async (req, res) => {
    try {
        const leadData = req.body;

        const lead = await Lead.create({
            name: leadData.name,
            email: leadData.email,
            normalizedPhone: leadData.phone,
            message: leadData.message,
            consent: leadData.consent
        });

        res.status(201).json({
            success: true,
            message: "Lead created successfully!",
            data: lead
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { createLead };
