const dotenv = require("dotenv");
dotenv.config();

function AuthenticateRetry(req , res , next){

    const providedKey = req.headers["x-retry"];
    const key = process.env.RETRY_SECRET;

    if(!providedKey){
        return res.status(403).json({
            success: false,
            message: "Invalid Key"
        });
    }

    if(key == providedKey){
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Invalid Key"
    });
}


module.exports  = AuthenticateRetry;