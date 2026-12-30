const mongoose =  require("mongoose");
const dotenv  = require("dotenv");

dotenv.config();

const connectionstring = process.env.MONGODB_URI
const connectDB = async ()=>{

    if(connectionstring){
        await mongoose.connect(process.env.MONGODB_URI , {
            maxPoolSize: 10,
            minPoolSize:2,
        });
    }
    else{
        throw Error("Connection String Is not Found!");
    }
}

module.exports= connectDB;