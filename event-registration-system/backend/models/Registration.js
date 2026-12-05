
const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true
    },

    registrationDate: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true });

// One user can register only once for one event
registrationSchema.index(
    { userId: 1, eventId: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "Registration",
    registrationSchema
);
