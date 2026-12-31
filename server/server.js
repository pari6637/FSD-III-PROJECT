
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to EventSphere Backend!");
});

// API health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "EventSphere API is running successfully!"
    });
});

// Server port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`EventSphere server running on port ${PORT}`);
});
