
const express = require("express");
const { body, validationResult } = require("express-validator");

const Event = require("../models/Event");
const Registration = require("../models/Registration");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// VIEW ALL EVENTS
router.get("/", async (req, res) => {

    try {
        const events = await Event.find().sort({ date: 1 });

        res.json(events);

    } catch (error) {
        res.status(500).json({
            message: "Could not load events"
        });
    }
});

// VIEW SINGLE EVENT
router.get("/:id", async (req, res) => {

    try {
        if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.json(event);

    } catch (error) {
        res.status(500).json({
            message: "Could not load event"
        });
    }
});

// ADD EVENT - ADMIN ONLY
router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    [
        body("title").trim().isLength({ min: 3, max: 100 }),
        body("description").optional().isString().isLength({ max: 1000 }),
        body("date").isISO8601(),
        body("venue").trim().isLength({ min: 2, max: 150 }),
        body("seatLimit").isInt({ min: 1 })
    ],
    async (req, res) => {

        try {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            const { title, description, date, venue, seatLimit } = req.body;

            if (new Date(date) <= new Date()) {
                return res.status(400).json({
                    message: "Event date must be in the future"
                });
            }

            const event = await Event.create({
                title,
                description: description || "",
                date: new Date(date),
                venue,
                seatLimit: Number(seatLimit),
                availableSeats: Number(seatLimit)
            });

            res.status(201).json({
                message: "Event created successfully",
                event
            });

        } catch (error) {
            res.status(500).json({
                message: "Could not create event"
            });
        }
    }
);

// UPDATE EVENT - ADMIN ONLY
router.put(
    "/:id",
    authMiddleware,
    adminMiddleware,
    [
        body("title").optional().trim().isLength({ min: 3, max: 100 }),
        body("description").optional().isString().isLength({ max: 1000 }),
        body("date").optional().isISO8601(),
        body("venue").optional().trim().isLength({ min: 2, max: 150 }),
        body("seatLimit").optional().isInt({ min: 1 })
    ],
    async (req, res) => {

        try {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid event ID"
                });
            }

            const allowedFields = [
                "title", "description", "date", "venue", "seatLimit"
            ];

            const updates = {};

            for (const field of allowedFields) {
                if (req.body[field] !== undefined) {
                    updates[field] = req.body[field];
                }
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({
                    message: "No valid fields provided"
                });
            }

            if (updates.date && new Date(updates.date) <= new Date()) {
                return res.status(400).json({
                    message: "Event date must be in the future"
                });
            }

            const event = await Event.findById(req.params.id);

            if (!event) {
                return res.status(404).json({
                    message: "Event not found"
                });
            }

            if (updates.seatLimit !== undefined) {
                const registeredCount = await Registration.countDocuments({
                    eventId: event._id
                });

                if (Number(updates.seatLimit) < registeredCount) {
                    return res.status(400).json({
                        message: "Seat limit cannot be below registered count"
                    });
                }

                event.seatLimit = Number(updates.seatLimit);
                event.availableSeats = event.seatLimit - registeredCount;

                delete updates.seatLimit;
            }

            Object.assign(event, updates);

            await event.save();

            res.json({
                message: "Event updated successfully",
                event
            });

        } catch (error) {
            res.status(500).json({
                message: "Could not update event"
            });
        }
    }
);

// DELETE EVENT - ADMIN ONLY
router.delete(
    "/:id",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {
            if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid event ID"
                });
            }

            const event = await Event.findById(req.params.id);

            if (!event) {
                return res.status(404).json({
                    message: "Event not found"
                });
            }

            const registrations = await Registration.countDocuments({
                eventId: event._id
            });

            if (registrations > 0) {
                return res.status(409).json({
                    message: "Cannot delete an event with registrations"
                });
            }

            await Event.findByIdAndDelete(req.params.id);

            res.json({
                message: "Event deleted successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: "Could not delete event"
            });
        }
    }
);

module.exports = router;
