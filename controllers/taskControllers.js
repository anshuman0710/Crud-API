const db = require("../config/db");

// GET /tasks
const getTasks = (req, res) => {
    try {
        const tasks = db.prepare("SELECT * FROM tasks").all();

        const result = tasks.map(task => ({
            ...task,
            done: Boolean(task.done)
        }));

        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /tasks/:id
const getTask = (req, res) => {
    try {
        const id = Number(req.params.id);

        const task = db
            .prepare("SELECT * FROM tasks WHERE id = ?")
            .get(id);

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        task.done = Boolean(task.done);

        res.status(200).json(task);

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
};

// POST /tasks
const createTask = (req, res) => {
    try {

        const { title } = req.body;

        if (!title || title.trim() === "") {
            return res.status(400).json({
                error: "Title is required"
            });
        }

        const info = db.prepare(
            "INSERT INTO tasks(title,done) VALUES(?,?)"
        ).run(title.trim(), 0);

        const task = db.prepare(
            "SELECT * FROM tasks WHERE id=?"
        ).get(info.lastInsertRowid);

        task.done = Boolean(task.done);

        res.status(201).json(task);

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
};

// PUT /tasks/:id
const updateTask = (req, res) => {

    try {

        const id = Number(req.params.id);

        const { title, done } = req.body;

        if (
            !title ||
            title.trim() === "" ||
            typeof done !== "boolean"
        ) {
            return res.status(400).json({
                error: "Invalid request body"
            });
        }

        const old = db.prepare(
            "SELECT * FROM tasks WHERE id=?"
        ).get(id);

        if (!old) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        db.prepare(
            `UPDATE tasks
             SET title=?,done=?
             WHERE id=?`
        ).run(
            title.trim(),
            done ? 1 : 0,
            id
        );

        const updated = db.prepare(
            "SELECT * FROM tasks WHERE id=?"
        ).get(id);

        updated.done = Boolean(updated.done);

        res.status(200).json(updated);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

};

// DELETE /tasks/:id
const deleteTask = (req, res) => {

    try {

        const id = Number(req.params.id);

        const task = db.prepare(
            "SELECT * FROM tasks WHERE id=?"
        ).get(id);

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        db.prepare(
            "DELETE FROM tasks WHERE id=?"
        ).run(id);

        res.sendStatus(204);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

};

module.exports = {
    getTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask
};