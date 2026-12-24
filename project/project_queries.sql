SELECT
    tasks.title,
    tasks.status,
    tasks.priority,
    users.email,
    categories.name AS category
FROM tasks
JOIN users ON tasks.user_id = users.id
LEFT JOIN categories ON tasks.category_id = categories.id;