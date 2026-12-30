const { upsertLead } = require("../Services/LeadService");
const { upsertRetryRecord } = require("../Services/queueService");

// website fields -> Zoho API names (Last_Name is required by Zoho)
const toZohoLead = ({ name, email, phone, message }) => ({
    Last_Name: name.trim(),
    Phone: phone,
    Description: message,
    ...(email && { Email: email.trim().toLowerCase() }),
});

const LeadController = async (req, res, next) => {
    const lead = toZohoLead(req.body);
    let failure;

    try {
        const response = await upsertLead(lead);
        console.log("Failed! : status ->" , response);

        if (response.success) {
            res.locals.outcome = "success";
            res.locals.crmRecordId = response.recordId;
            return res.status(200).json({ success: true, recordId: response.recordId });
        }
        failure = JSON.stringify(response.result);
        console.log("Failed! : status ->" , response.status);
        if ([401,408, 429, 500, 502, 503, 504].includes(response.status)) {
            
            failure = JSON.stringify(response.result);
        } 
        else {
            // Permanent CRM failure
            return res.status(400).json({
                success: false,
                message: "Lead could not be processed"
            });
        }
    } catch (error) {
        failure = error.message;
    }

    try {
        console.log("Storing in the Queue");
        await upsertRetryRecord({ payload: lead, error: failure });
        res.locals.outcome = "queued";
        res.locals.error = failure;
        return res.status(202).json({ success: true, message: "Lead received" });
    } catch (error) {
        return next(error);
    }
};

module.exports = { LeadController };