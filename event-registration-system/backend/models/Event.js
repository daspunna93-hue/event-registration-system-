
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },

    description: {
        type: String,
        maxlength: 1000,
        default: ""
    },

    date: {
        type: Date,
        required: true
    },

    venue: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },

    seatLimit: {
        type: Number,
        required: true,
        min: 1
    },

    availableSeats: {
        type: Number,
        required: true,
        min: 0
    }

}, { timestamps: true });

module.exports = mongoose.model("Event", eventSchema);
