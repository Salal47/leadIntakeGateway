
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const crypto = require("crypto");
const Source = require("../src/Models/Source");

dotenv.config();

const hash = (key) =>
    crypto.createHash("sha256").update(key).digest("hex");

async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected");

        await Source.insertMany([
            {
                name: "Postman Test",
                apiKeyHash: hash("test_postman_123"),
                allowedOrigins: ["http://localhost:3000"],
                isActive: true
            },
            {
                name: "Website",
                apiKeyHash: hash("test_website_456"),
                allowedOrigins: ["https://example.com"],
                isActive: true
            },
            {
                name: "Inactive Source",
                apiKeyHash: hash("test_inactive_789"),
                allowedOrigins: ["http://localhost:3000"],
                isActive: false
            }
        ]);

        console.log("Sources seeded successfully");

    } catch (error) {
        console.error("Seeding failed:", error);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
