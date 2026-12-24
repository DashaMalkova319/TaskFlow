const express = require("express");
const router = express.Router();

const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Получение всех пользователей (только для администратора)
router.get("/", authMiddleware, roleMiddleware("admin"), async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, email, role FROM users"
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;