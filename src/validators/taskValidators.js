const { z } = require("zod");

const createTaskSchema = z.object({
    title: z.string()
        .min(1, "Название задачи не может быть пустым")
        .max(150, "Название слишком длинное"),

    description: z.string().optional(),

    priority: z.enum(["low", "medium", "high"]).optional(),

    deadline: z.string().optional(),

    category_id: z.number().int().positive().nullable().optional()
});

const updateTaskSchema = z.object({
    title: z.string().min(1).max(150).optional(),

    description: z.string().optional(),

    status: z.enum(["pending", "in_progress", "completed"]).optional(),

    priority: z.enum(["low", "medium", "high"]).optional(),

    deadline: z.string().optional(),

    category_id: z.number().int().positive().nullable().optional()
});

module.exports = {
    createTaskSchema,
    updateTaskSchema
};