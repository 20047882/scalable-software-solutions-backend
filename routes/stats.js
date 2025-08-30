const express = require("express");
const { client, config } = require("../config");
const router = express.Router();

// Cosmos container
const stats = client.database(config.databaseId).container(config.containers.stats);

// Increment view count
router.post("/:videoId/view", async (req, res) => {
    try {
        const videoId = req.params.videoId;

        const { resource: statDoc } = await stats.item(`stats_${videoId}`, videoId).read();

        if (statDoc) {
            statDoc.views = (statDoc.views || 0) + 1;
            statDoc.updatedAt = new Date().toISOString();
            await stats.items.upsert(statDoc);
        } else {
            await stats.items.create({
                id: `stats_${videoId}`,
                videoId,
                views: 1,
                likes: 0,
                comments: 0,
                avgRating: 0,
                updatedAt: new Date().toISOString(),
            });
        }

        res.json({ message: "View counted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get stats for a video
router.get("/:videoId", async (req, res) => {
    try {
        const videoId = req.params.videoId;
        const { resource } = await stats.item(`stats_${videoId}`, videoId).read();

        res.json(resource || { videoId, views: 0, likes: 0, comments: 0, avgRating: 0 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
