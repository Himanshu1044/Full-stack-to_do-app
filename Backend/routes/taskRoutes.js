import express from 'express';
import db from '../config/db.js';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();

// Create task
router.post('/', isAuthenticated, async (req, res) => {
    const { title } = req.body;

    if (!title || title.trim() === "") {
        return res.status(400).send("Task cannot be empty");
    }

    try {
        await db.query(
            "INSERT INTO tasks (title, user_id) VALUES ($1, $2)",
            [title.trim(), req.user.id]
        );

        res.status(201).send("Task created");

    } catch (err) {
        console.log(err);
        res.status(500).send("Server error");
    }
});

// Get tasks
router.get('/', isAuthenticated, async (req, res) => {
    try {
        const result = await db.query(
            "SELECT id, title, completed FROM tasks WHERE user_id = $1",
            [req.user.id]
        );

        res.json(result.rows);

    } catch (err) {
        console.log(err);
        res.status(500).send("Error fetching tasks");
    }
});

router.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('dashboard');
});

// Update task
router.put('/:id', isAuthenticated, async (req, res) => {
    const { title } = req.body;
    const { id } = req.params;

    if (!title || title.trim() === "") {
        return res.status(400).send("Task cannot be empty");
    }

    try {
        const result = await db.query(
            "UPDATE tasks SET title = $1 WHERE id = $2 AND user_id = $3 RETURNING *",
            [title.trim(), id, req.user.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).send("Task not found");
        }

        res.send("Task updated");

    } catch (err) {
        console.log(err);
        res.status(500).send("Error updating task");
    }
});

router.patch('/:id/toggle', isAuthenticated, async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query(
            "UPDATE tasks SET completed = NOT completed WHERE id = $1 AND user_id = $2 RETURNING *",
            [id, req.user.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).send("Task not found");
        }

        res.json(result.rows[0]);

    } catch (err) {
        console.log(err);
        res.status(500).send("Error updating task");
    }
});

// Delete task
router.delete('/:id', isAuthenticated, async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query(
            "DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *",
            [id, req.user.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).send("Task not found");
        }

        res.send("Task deleted");

    } catch (err) {
        console.log(err);
        res.status(500).send("Error deleting task");
    }
});

export default router;