
import express from "express";
import Registration from "../models/Registration.js";
import Event from "../models/Event.js";
import { protect, authorize } from "../middleware/auth.js";
import crypto from "crypto";

const router = express.Router();

// 1. Register for an event
router.post("/", protect, authorize("student"), async (req, res) => {
    try {
        const { eventId } = req.body;

        const event = await Event.findOne({
            _id: eventId,
            status: "approved"
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found or not approved."
            });
        }

        const existing = await Registration.findOne({
            student: req.user.id,
            event: eventId
        });

        if (existing && existing.status === "registered") {
            return res.status(400).json({
                success: false,
                message: "You are already registered for this event."
            });
        }

        const count = await Registration.countDocuments({
            event: eventId,
            status: "registered"
        });

        if (count >= event.capacity) {
            return res.status(400).json({
                success: false,
                message: "Sorry, this event is full."
            });
        }

        let registration;

        if (existing) {
            existing.status = "registered";
            existing.attendance = false;
            existing.qrCode = crypto.randomUUID();
            registration = await existing.save();
        } else {
            registration = await Registration.create({
                student: req.user.id,
                event: eventId,
                qrCode: crypto.randomUUID()
            });
        }

        res.status(201).json({
            success: true,
            message: "Event registration successful!",
            registration
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 2. View my registrations
router.get("/my", protect, authorize("student"), async (req, res) => {
    try {
        const registrations = await Registration.find({
            student: req.user.id,
            status: "registered"
        }).populate("event");

        res.json({
            success: true,
            registrations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 3. Cancel a registration
router.delete("/:id", protect, authorize("student"), async (req, res) => {
    try {
        const registration = await Registration.findOne({
            _id: req.params.id,
            student: req.user.id,
            status: "registered"
        });

        if (!registration) {
            return res.status(404).json({
                success: false,
                message: "Registration not found."
            });
        }

        registration.status = "cancelled";
        await registration.save();

        res.json({
            success: true,
            message: "Registration cancelled successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// 4. View participants of an event (Organizer)
router.get(
    "/event/:eventId/participants",
    protect,
    authorize("organizer"),
    async (req, res) => {
        try {
            const event = await Event.findOne({
                _id: req.params.eventId,
                organizer: req.user.id
            });

            if (!event) {
                return res.status(404).json({
                    success: false,
                    message: "Event not found or access denied."
                });
            }

            const participants = await Registration.find({
                event: event._id,
                status: "registered"
            }).populate("student", "name email");

            res.json({
                success: true,
                totalParticipants: participants.length,
                participants
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);

// 5. Mark attendance (Organizer)
router.patch(
    "/:id/attendance",
    protect,
    authorize("organizer"),
    async (req, res) => {
        try {
            const registration = await Registration.findById(
                req.params.id
            ).populate("event");

            if (!registration || registration.status !== "registered") {
                return res.status(404).json({
                    success: false,
                    message: "Active registration not found."
                });
            }

            if (
                registration.event.organizer.toString() !== req.user.id
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot manage this event's attendance."
                });
            }

            registration.attendance = true;
            await registration.save();

            res.json({
                success: true,
                message: "Attendance marked successfully!",
                registration
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);


export default router;
