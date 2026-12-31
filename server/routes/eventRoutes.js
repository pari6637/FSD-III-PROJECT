
import express from "express";
import Event from "../models/Event.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// GET ALL APPROVED EVENTS
router.get("/", async (req, res) => {
    try {
        const events = await Event.find({ status: "approved" })
            .populate("organizer", "name email")
            .sort({ date: 1 });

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

// CREATE EVENT (Organizer only)
router.post(
    "/",
    protect,
    authorize("organizer"),
    async (req, res) => {
        try {
            const {
                title,
                description,
                category,
                date,
                time,
                venue,
                capacity,
                image
            } = req.body;

            if (
                !title || !description || !category ||
                !date || !time || !venue || !capacity
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please fill all required fields."
                });
            }

            const event = await Event.create({
                title,
                description,
                category,
                date,
                time,
                venue,
                capacity,
                image,
                organizer: req.user.id
            });

            res.status(201).json({
                success: true,
                message: "Event submitted for admin approval!",
                event
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);

// UPDATE EVENT (Organizer who created it)
router.put("/:id", protect, authorize("organizer"), async (req, res) => {
    try {
        const event = await Event.findOne({
            _id: req.params.id,
            organizer: req.user.id
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found or access denied."
            });
        }

        const allowedFields = [
            "title", "description", "category",
            "date", "time", "venue", "capacity", "image"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                event[field] = req.body[field];
            }
        });

        await event.save();

        res.status(200).json({
            success: true,
            message: "Event updated successfully!",
            event
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE EVENT (Organizer who created it)
router.delete("/:id", protect, authorize("organizer"), async (req, res) => {
    try {
        const event = await Event.findOneAndDelete({
            _id: req.params.id,
            organizer: req.user.id
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found or access denied."
            });
        }

        res.status(200).json({
            success: true,
            message: "Event deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get events created by the logged-in organizer
router.get(
    "/my",
    protect,
    authorize("organizer"),
    async (req, res) => {
        try {
            const events = await Event.find({
                organizer: req.user.id
            }).sort({ createdAt: -1 });

            res.status(200).json({
                success: true,
                events
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Unable to fetch organizer events."
            });
        }
    }
);


export default router;
