const express = require('express');
let app = express();


app.get("/test" , async (req, res) =>{
    res.send("Server is working!");
})


app.listen(3000 , ()=>{
    console.log("Server is running! ");
})