const { z } = require("zod");

const createCategorySchema = z.object({
    name: z.string()
        .min(1, "Название категории не может быть пустым")
        .max(100, "Название слишком длинное")
});

module.exports = {
    createCategorySchema
};