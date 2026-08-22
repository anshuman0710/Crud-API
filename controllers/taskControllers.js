const { pool } = require("../config/db");

// GET /tasks
const getTasks = async (req, res, next) => {
    try {
        const result = await pool.query("SELECT * FROM tasks ORDER BY id;");
        res.status(200).json(result.rows);
    } catch (err) {
        next(err);
    }
};

// GET /tasks/:id
const getTask = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        const result = await pool.query("SELECT * FROM tasks WHERE id = $1;", [id]);
        const task = result.rows[0];

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json(task);

    } catch (err) {
        next(err);
    }
};

// POST /tasks
const createTask = async (req, res, next) => {
    try {

        const { title, done } = req.body;

        if (typeof title !== "string" || title.trim() === "") {
            return res.status(400).json({
                error: "Title is required"
            });
        }

        const taskDone = typeof done === "boolean" ? done : false;

        const result = await pool.query(
            `INSERT INTO tasks (title, done)
             VALUES ($1, $2)
             RETURNING *;`,
            [title.trim(), taskDone]
        );

        const task = result.rows[0];

        res.status(201).json(task);

    } catch (err) {
        next(err);
    }
};

// PUT /tasks/:id
const updateTask = async (req, res, next) => {

    try {

        const id = Number(req.params.id);

        const { title, done } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        if (
            typeof title !== "string" ||
            title.trim() === "" ||
            typeof done !== "boolean"
        ) {
            return res.status(400).json({
                error: "Invalid request body"
            });
        }

        const result = await pool.query(
            `UPDATE tasks
             SET title = $1, done = $2
             WHERE id = $3
             RETURNING *;`,
            [
                title.trim(),
                done,
                id
            ]
        );

        const updated = result.rows[0];

        if (!updated) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json(updated);

    } catch (err) {

        next(err);

    }

};

// DELETE /tasks/:id
const deleteTask = async (req, res, next) => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        const result = await pool.query(
            `DELETE FROM tasks
             WHERE id = $1
             RETURNING *;`,
            [id]
        );

        const task = result.rows[0];

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.sendStatus(204);

    } catch (err) {

        next(err);

    }

};

module.exports = {
    getTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask
};