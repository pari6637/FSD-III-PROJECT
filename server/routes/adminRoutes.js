
import express from "express";
import Event from "../models/Event.js";
import User from "../models/User.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// 1. GET ALL EVENTS (Admin only)
router.get("/events", protect, authorize("admin"), async (req, res) => {
    try {
        const events = await Event.find()
            .populate("organizer", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 2. GET PENDING EVENTS (Admin only)
router.get("/events/pending", protect, authorize("admin"), async (req, res) => {
    try {
        const events = await Event.find({ status: "pending" })
            .populate("organizer", "name email");

        res.status(200).json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 3. APPROVE EVENT (Admin only)
router.patch("/events/:id/approve", protect, authorize("admin"), async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            { status: "approved" },
            { new: true, runValidators: true }
        );

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Event approved successfully!",
            event
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 4. REJECT EVENT (Admin only)
router.patch("/events/:id/reject", protect, authorize("admin"), async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            { status: "rejected" },
            { new: true, runValidators: true }
        );

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Event rejected successfully!",
            event
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 5. GET ALL USERS (Admin only)
router.get("/users", protect, authorize("admin"), async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
