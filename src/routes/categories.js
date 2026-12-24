const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const pool = require("../db");
const validateMiddleware = require("../middleware/validateMiddleware");
const { createCategorySchema } = require("../validators/categoryValidators");

router.get("/", authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM categories WHERE user_id = $1",
            [req.user.id]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Создание новой категории
router.post("/", authMiddleware, validateMiddleware(createCategorySchema), async (req, res) => {
    try {
        const { name } = req.body;

        const result = await pool.query(
            `INSERT INTO categories (name, user_id)
            VALUES ($1, $2)
            RETURNING *`,
            [name, req.user.id]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Удаление категории
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM categories WHERE id = $1 AND user_id = $2 RETURNING *",
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category deleted successfully",
            category: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;