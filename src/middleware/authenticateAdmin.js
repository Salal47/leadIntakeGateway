const dotenv = require("dotenv");
dotenv.config();


function AuthenticateAdmin(req , res , next){

    const provided = req.headers["x-admin-key"];
    const key = process.env.ADMIN_KEY;

    if(!provided){
        return res.status(403).json({
            success: false,
            message: "Invalid Key"
        });
    }

    if(key == provided){
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Invalid Key"
    });
}


module.exports  = AuthenticateAdmin;