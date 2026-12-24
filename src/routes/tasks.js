const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const pool = require("../db");
const validateMiddleware = require("../middleware/validateMiddleware");
const {
    createTaskSchema,
    updateTaskSchema
} = require("../validators/taskValidators");

router.get("/", authMiddleware, async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
        const offset = (page - 1) * limit;

        const { status, priority } = req.query;

        if (status && !["pending", "in_progress", "completed"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        if (priority && !["low", "medium", "high"].includes(priority)) {
            return res.status(400).json({ message: "Invalid priority" });
        }

        let query = "SELECT * FROM tasks WHERE user_id = $1";
        const values = [req.user.id];

        // Фильтрация по статусу
        if (status) {
            values.push(status);
            query += ` AND status = $${values.length}`;
        }

        // Фильтрация по приоритету
        if (priority) {
            values.push(priority);
            query += ` AND priority = $${values.length}`;
        }

        // Пагинация
        values.push(limit);
        query += ` ORDER BY id LIMIT $${values.length}`;

        values.push(offset);
        query += ` OFFSET $${values.length}`;

        const result = await pool.query(query, values);

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Получение одной задачи по ID
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const id = req.params.id;

        const result = await pool.query(
            "SELECT * FROM tasks WHERE id = $1 AND user_id = $2",
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Создание новой задачи
router.post("/", authMiddleware, validateMiddleware(createTaskSchema), async (req, res) => {
    try {
        const { title, description, priority, deadline, category_id } = req.body;

        if (category_id !== undefined && category_id !== null) {
            const categoryResult = await pool.query(
                "SELECT id FROM categories WHERE id = $1 AND user_id = $2",
                [category_id, req.user.id]
            );

            if (categoryResult.rows.length === 0) {
                return res.status(400).json({
                    message: "Category not found or does not belong to you"
                });
            }
        }

        const result = await pool.query(
            `INSERT INTO tasks (title, description, priority, deadline, user_id, category_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [title, description, priority, deadline, req.user.id, category_id]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Изменение задачи
router.patch("/:id", authMiddleware, validateMiddleware(updateTaskSchema), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority, deadline, category_id } = req.body;

        const fields = [];
        const values = [];

        // Добавляем только переданные поля
        if (title !== undefined) {
            values.push(title);
            fields.push(`title = $${values.length}`);
        }

        if (description !== undefined) {
            values.push(description);
            fields.push(`description = $${values.length}`);
        }

        if (status !== undefined) {
            values.push(status);
            fields.push(`status = $${values.length}`);
        }

        if (priority !== undefined) {
            values.push(priority);
            fields.push(`priority = $${values.length}`);
        }

        if (deadline !== undefined) {
            values.push(deadline);
            fields.push(`deadline = $${values.length}`);
        }

        if (category_id !== undefined) {
            values.push(category_id);
            fields.push(`category_id = $${values.length}`);
        }

        if (fields.length === 0) {
            return res.status(400).json({
                message: "No fields to update"
            });
        }

        values.push(id);
        values.push(req.user.id);

        const query = `
            UPDATE tasks
            SET ${fields.join(", ")}
            WHERE id = $${values.length - 1}
            AND user_id = $${values.length}
            RETURNING *
        `;

        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Удаление задачи
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *",
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully",
            task: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
module.exports = router;