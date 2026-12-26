
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Data = require("./Data");

const app = express();

app.use(cors());
app.use(express.json());
const path = require("path");

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});
app.use(express.static(__dirname));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Atlas connected successfully!"))
    .catch((error) => console.log("MongoDB connection error:", error.message));

// Test API
app.get("/api", (req, res) => {
    res.json({ message: "Data Visualization Dashboard API is running!" });
});

// Get all data
app.get("/api/data", async (req, res) => {
    try {
        const data = await Data.find();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add data
app.post("/api/data", async (req, res) => {
    try {
        const newData = new Data({
            label: req.body.label,
            value: req.body.value
        });

        const savedData = await newData.save();
        res.status(201).json(savedData);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update data
app.put("/api/data/:id", async (req, res) => {
    try {
        const updatedData = await Data.findByIdAndUpdate(
            req.params.id,
            {
                label: req.body.label,
                value: req.body.value
            },
            { new: true, runValidators: true }
        );

        if (!updatedData) {
            return res.status(404).json({ message: "Data not found" });
        }

        res.json(updatedData);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete data
app.delete("/api/data/:id", async (req, res) => {
    try {
        const deletedData = await Data.findByIdAndDelete(req.params.id);

        if (!deletedData) {
            return res.status(404).json({ message: "Data not found" });
        }

        res.json({ message: "Data deleted successfully!" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
