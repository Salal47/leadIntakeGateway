const { upsertRetryRecord, processRetryQueue , GetLeadFromQueue } = require('../Services/queueService');

let limit =  20
const adminController =async (req, res)=>{
    let page =  req.query.page || 0;
    let response = await GetLeadFromQueue(page ,limit);
    if(!response){
        return res.status(404).send("Nothing is Found!");
    }
    return res.status(200).json({
        res,
    })
}

module.exports = adminController;