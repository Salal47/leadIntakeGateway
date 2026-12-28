
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/database");
const leadRoutes = require("./Routes/leadRoutes");

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use("/leads", leadRoutes);

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Lead Intake Gateway is running!"
    });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();
        

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
