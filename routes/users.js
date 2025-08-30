const express = require("express");
const { client, config } = require("../config");
const router = express.Router();

const container = client.database(config.databaseId).container(config.containers.users);

// Create a user
router.post("/", async (req, res) => {
    try {
        const { id, name, role, email, password } = req.body;
        const { resource } = await container.items.create({ id, name, role, email, password });
        res.status(201).json(resource);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all users
router.get("/", async (req, res) => {
    try {
        const query = "SELECT * FROM c";
        const { resources } = await container.items.query(query).fetchAll();
        res.json(resources);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // find user
        const query = {
            query: "SELECT * FROM c WHERE c.email = @email",
            parameters: [{ name: "@email", value: email }]
        };

        const { resources } = await container.items.query(query).fetchAll();
        const user = resources[0];

        if (!user || user.password !== password) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // fake token with expiry
        const fakeToken = {
            token: `token-${Math.random().toString(36).substring(2)}`,
            expiresIn: 4 * 60 * 60 * 1000, // 4 hours in ms
            issuedAt: Date.now()
        };

        res.json({ user: { id: user.id, email: user.email, role: user.role }, ...fakeToken });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
