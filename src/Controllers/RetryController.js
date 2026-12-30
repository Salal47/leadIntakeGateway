const axios = require("axios");
const {
    processRetryQueue
} = require("../Services/queueService");
const {upsertLead , isleadExist} = require('./../Services/LeadService');
const RETRY_INTERVAL = 60 * 1000; // 1 minute

let isRunning = false;
let isStopped = false;
let timer = null;

// 2. Background retry worker
const startRetryWorker = () => {

    const runWorker = async () => {

        if (isRunning || isStopped) return;

        isRunning = true;

        try {
            console.log("Retry worker running...");

            await processRetryQueue(upsertLead);

        } catch (error) {
            console.error("Retry worker error:", error.message);

        } finally {

            isRunning = false;

            if (!isStopped) {
                timer = setTimeout(
                    runWorker,
                    RETRY_INTERVAL
                );
            }
        }
    };

    runWorker();

    return () => {
        isStopped = true;
        clearTimeout(timer);
    };
};

module.exports = startRetryWorker;