const pool = require("./src/db");

async function testConnection() {
    try {
        const result = await pool.query("SELECT NOW()");
        console.log("Подключение успешно!");
        console.log(result.rows[0]);
    } catch (error) {
        console.log("Ошибка подключения:", error.message);
    } finally {
        await pool.end();
    }
}

testConnection();