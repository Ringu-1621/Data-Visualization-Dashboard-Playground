
const mongoose = require("mongoose");

const dataSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true
    },
    value: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

const Data = mongoose.model("Data", dataSchema);

module.exports = Data;
