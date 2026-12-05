
const express = require("express");

const Event = require("../models/Event");
const Registration = require("../models/Registration");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// REGISTER FOR EVENT
router.post("/:eventId", authMiddleware, async (req, res) => {

    try {
        const { eventId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(eventId)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await Event.findOneAndUpdate(
            {
                _id: eventId,
                date: { $gt: new Date() },
                availableSeats: { $gt: 0 }
            },
            {
                $inc: { availableSeats: -1 }
            },
            { new: true }
        );

        if (!event) {
            return res.status(400).json({
                message: "Event unavailable or fully booked"
            });
        }

        try {
            const registration = await Registration.create({
                userId: req.user.id,
                eventId: eventId
            });

            res.status(201).json({
                message: "Event registration successful",
                registration,
                availableSeats: event.availableSeats
            });

        } catch (error) {

            await Event.updateOne(
                { _id: eventId },
                { $inc: { availableSeats: 1 } }
            );

            if (error.code === 11000) {
                return res.status(409).json({
                    message: "You already registered for this event"
                });
            }

            throw error;
        }

    } catch (error) {
        res.status(500).json({
            message: "Registration failed"
        });
    }
});

// VIEW OWN REGISTRATIONS
router.get("/my/list", authMiddleware, async (req, res) => {

    try {
        const registrations = await Registration.find({
            userId: req.user.id
        }).populate("eventId");

        res.json(registrations);

    } catch (error) {
        res.status(500).json({
            message: "Could not load registrations"
        });
    }
});

// CANCEL REGISTRATION
router.delete("/:eventId", authMiddleware, async (req, res) => {

    try {
        const { eventId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(eventId)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const registration = await Registration.findOneAndDelete({
            userId: req.user.id,
            eventId: eventId
        });

        if (!registration) {
            return res.status(404).json({
                message: "Registration not found"
            });
        }

        await Event.updateOne(
            { _id: eventId },
            { $inc: { availableSeats: 1 } }
        );

        res.json({
            message: "Registration cancelled successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Cancellation failed"
        });
    }
});

module.exports = router;
