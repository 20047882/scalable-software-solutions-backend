const express = require("express");
const { client, config } = require("../config");
const router = express.Router();

const container = client.database(config.databaseId).container(config.containers.videos);

// Upload a video (metadata only; actual video in Azure Blob Storage)
router.post("/", async (req, res) => {
    try {
        const video = req.body;
        const { resource } = await container.items.create(video);
        res.status(201).json(resource);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all videos
router.get("/", async (req, res) => {
    try {
        const query = "SELECT * FROM c ORDER BY c.createdAt DESC";
        const { resources } = await container.items.query(query).fetchAll();
        res.json(resources);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Search videos
router.get("/search", async (req, res) => {
    try {
        const { title } = req.query;
        const query = {
            query: "SELECT * FROM c WHERE CONTAINS(c.title, @title)",
            parameters: [{ name: "@title", value: title }]
        };
        const { resources } = await container.items.query(query).fetchAll();
        res.json(resources);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
