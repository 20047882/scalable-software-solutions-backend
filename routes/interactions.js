const express = require("express");
const { client, config } = require("../config");
const router = express.Router();

// Cosmos containers
const interactions = client.database(config.databaseId).container(config.containers.interactions);
const stats = client.database(config.databaseId).container(config.containers.videostats);

// Like a video
router.post("/:videoId/like", async (req, res) => {
    try {
        const { userId } = req.body;
        const videoId = req.params.videoId;

        const newLike = {
            id: `${videoId}_${userId}_like`,
            videoId,
            userId,
            type: "like",
            createdAt: new Date().toISOString(),
        };

        await interactions.items.upsert(newLike);

        // update likes in stats
        const { resource: statDoc } = await stats.item(`stats_${videoId}`, videoId).read();
        if (statDoc) {
            statDoc.likes = (statDoc.likes || 0) + 1;
            statDoc.updatedAt = new Date().toISOString();
            await stats.items.upsert(statDoc);
        } else {
            await stats.items.create({
                id: `stats_${videoId}`,
                videoId,
                views: 0,
                likes: 1,
                comments: 0,
                avgRating: 0,
                updatedAt: new Date().toISOString(),
            });
        }

        res.json({ message: "Video liked" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Rate a video
router.post("/:videoId/rate", async (req, res) => {
    try {
        const { userId, rating } = req.body;
        const videoId = req.params.videoId;

        const newRating = {
            id: `${videoId}_${userId}_rating`,
            videoId,
            userId,
            type: "rating",
            rating,
            createdAt: new Date().toISOString(),
        };

        await interactions.items.upsert(newRating);

        // update stats (average rating)
        const { resources: ratings } = await interactions.items
            .query({
                query: "SELECT c.rating FROM c WHERE c.videoId = @videoId AND c.type = 'rating'",
                parameters: [{ name: "@videoId", value: videoId }],
            })
            .fetchAll();

        const avg = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

        const { resource: statDoc } = await stats.item(`stats_${videoId}`, videoId).read();
        if (statDoc) {
            statDoc.avgRating = avg;
            statDoc.updatedAt = new Date().toISOString();
            await stats.items.upsert(statDoc);
        } else {
            await stats.items.create({
                id: `stats_${videoId}`,
                videoId,
                views: 0,
                likes: 0,
                comments: 0,
                avgRating: avg,
                updatedAt: new Date().toISOString(),
            });
        }

        res.json({ message: "Rating submitted", avgRating: avg });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
