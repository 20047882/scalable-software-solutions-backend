const express = require("express");
const { client, config } = require("../config");
const router = express.Router();

const container = client.database(config.databaseId).container(config.containers.comments);

// Add comment
router.post("/", async (req, res) => {
    try {
        const comment = req.body;
        const { resource } = await container.items.create(comment);
        res.status(201).json(resource);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get comments by videoId
router.get("/:videoId", async (req, res) => {
    try {
        const { videoId } = req.params;
        const query = {
            query: "SELECT * FROM c WHERE c.videoId = @videoId",
            parameters: [{ name: "@videoId", value: videoId }]
        };
        const { resources } = await container.items.query(query).fetchAll();
        res.json(resources);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
