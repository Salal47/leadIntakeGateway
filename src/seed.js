
const mongoose = require("mongoose");
const connectDB = require("./config/database");
const Source = require("./Models/Source");

const seedSource = async () => {
    try {
        // 1. Connect with MongoDB
        await connectDB();

        // 2. Create source document
        const source = await Source.create({
            name: "Main Website",
            apiKeyHash: "some_hashed_key",
            allowedOrigins: [
                "http://localhost:5173",
                "https://company.com"
            ],
            isActive: true
        });

        console.log("Source created:", source._id);

    } catch (error) {
        console.error("Seed Error:", error.message);

    } finally {
        // 3. Close database connection
        await mongoose.disconnect();
    }
};

seedSource();
