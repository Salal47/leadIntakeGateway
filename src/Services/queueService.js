const RetryQueue = require("../Models/RetryQueue");

const RETRY_DELAY_MS = 1*60*1000; // 5 hours
const STUCK_AFTER_MS = 1 * 60 * 1000; // 15 minutes

const getNextAttemptAt = () => new Date(Date.now() + RETRY_DELAY_MS);

// payload se email aur phone nikalo
const getContact = (payload = {}) => {
    const data = payload.data?.[0] ?? payload;

    const email = (data.email || data.Email || "").trim().toLowerCase();
    const phone = String(data.phone || data.Phone || data.Mobile || "")
        .replace(/[^\d+]/g, "");

    return { email, phone };
};

// create ya update
const upsertRetryRecord = async ({ payload, error }) => {
    const { email, phone } = getContact(payload);

    const update = {
        payload,
        lastError: error?.message || error || null,
    };

    if (email) update.email = email;
    if (phone) update.Phone = phone;

    const conditions = [];
    if (email) conditions.push({ email });
    if (phone) conditions.push({ Phone: phone });

    if (!conditions.length) {
        return RetryQueue.create({ ...update, nextAttemptAt: getNextAttemptAt() });
    }

    return RetryQueue.findOneAndUpdate(
        { $or: conditions, status: { $in: ["waiting", "failed"] } },
        {
            $set: update,
            $setOnInsert: { nextAttemptAt: getNextAttemptAt() },
        },
        { new: true, upsert: true, runValidators: true }
    );
};

const markSuccess = (job) => {
    job.status = "completed";
    job.lastError = null;
    return job.save();
};

const markFailure = (job, error) => {
    job.attempts += 1;
    job.lastError = error?.message || String(error);

    if (job.attempts >= job.maxAttempts) {
        job.status = "dead";
    } else {
        job.status = "waiting";
        job.nextAttemptAt = getNextAttemptAt();
    }

    return job.save();
};

// ek due job uthao aur foran "processing" kar do, taake dobara na uthe
const claimNextJob = () =>
    RetryQueue.findOneAndUpdate(
        { status: "waiting", nextAttemptAt: { $lte: new Date() } },
        { $set: { status: "processing" } },
        { new: true, sort: { nextAttemptAt: 1 } }
    );


const claimNextJobBatch = (page , limit) =>{
    return RetryQueue.findMany(
        { status: "waiting"})
};
    

// server crash se "processing" mein atke records wapas lao
const releaseStuckJobs = () =>
    RetryQueue.updateMany(
        {
            status: "processing",
            updatedAt: { $lte: new Date(Date.now() - STUCK_AFTER_MS) },
        },
        { $set: { status: "waiting" } }
    );

// sendToZoho: aapka function jo payload Zoho ko bhejta hai
const processRetryQueue = async (sendToZoho) => {
    console.log("Retry worker running...");

    await releaseStuckJobs();

    let job;

    while ((job = await claimNextJob())) {
        try {
            console.log("Processing job:", job._id);

            const response = await sendToZoho(job.payload);

            if (response.success) {
                await markSuccess(job);
                console.log("Job completed:", job._id);
            } 
            else {
                await markFailure(
                    job,
                    new Error(JSON.stringify(response.result))
                );

                console.log("Job failed:", job._id);
            }

        } catch (error) {
            await markFailure(job, error);
            console.log("Retry worker error:", error.message);
        }
    }

    console.log("Done processing available jobs!");
};


const GetLeadFromQueue = async (page , lim)=>{
    return await RetryQueue.find().skip(page).limit(lim);
}

module.exports = { upsertRetryRecord, processRetryQueue , GetLeadFromQueue };