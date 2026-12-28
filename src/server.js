const express = require("express");
const connectDB = require("./config/database");
const dotenv = require("dotenv");
const { default: mongoose } = require("mongoose");
dotenv.config();
let app = express();
const db = mongoose.connection.db;
const startServer = async () => {
    try {
        await connectDB();

        const db = mongoose.connection.db;

        app.get("/testdb", async (req, res) => {
            try {
                const result = await db.collection("user").insertOne({
                    name: "Salal",
                    email: "salalshabbir@gmail.com",
                    age: 24
                });

                res.status(201).json(result);

            } catch (error) {
                res.status(500).json({
                    message: error.message
                });
            }
        });

        app.listen(process.env.PORT, () => {
            console.log("Server Started at:", process.env.PORT);
        });

    } catch (error) {
        console.error("Database Connection Failed:", error);
        process.exit(1);
    }
};
startServer();