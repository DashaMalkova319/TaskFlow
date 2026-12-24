const { z } = require("zod");

const registerSchema = z.object({
    email: z.string().email("Некорректный email"),

    password: z.string()
        .min(8, "Пароль должен содержать минимум 8 символов")
});

const loginSchema = z.object({
    email: z.string().email("Некорректный email"),
    password: z.string().min(1, "Введите пароль")
});

module.exports = {
    registerSchema,
    loginSchema
};