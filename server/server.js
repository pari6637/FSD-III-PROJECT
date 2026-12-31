
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to EventSphere Backend!");
});

// Health check route
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "EventSphere API is running successfully!"
    });
});

// Connect database and start server
const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`EventSphere server running on port ${PORT}`);
    });
};

startServer();
