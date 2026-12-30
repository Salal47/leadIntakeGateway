require("dotenv").config(); // first, before anything reads process.env

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/database");
const leadRoutes = require("./Routes/leadRoutes");
const limiter = require("./middleware/rateLimiter");
const startRetryWorker = require('./Controllers/RetryController');
const retryRoutes = require('./Routes/RetryRoutes');
const adminRoutes = require('./Routes/adminRoutes');


const app = express();
app.set("trust proxy", 1); // Render sits behind a proxy
app.use(cors()); // answers browser preflight; origin is still checked in auth
app.use(limiter);
app.use(express.json());

app.use('/jobs', retryRoutes);
app.use('/admin' ,adminRoutes);
app.use("/leads", leadRoutes);


app.get("/", (req, res) => {
    res.status(200).json({ success: true, message: "Lead Intake Gateway is running!" });
});

app.use((error, req, res, next) => {
    console.error(error);
    res.locals.error = error.message;
    const status = error.status || 500;
    res.status(status).json({
        success: false,
        message: status < 500 ? "Bad request" : "Internal server error",
    });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
        startRetryWorker();
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();