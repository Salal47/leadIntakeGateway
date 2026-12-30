const {
    processRetryQueue
} = require("../Services/queueService");
const {upsertLead , isleadExist} = require('./../Services/LeadService');

const startRetry = async (req , res) => {
    await processRetryQueue(upsertLead);
};

module.exports = startRetry;