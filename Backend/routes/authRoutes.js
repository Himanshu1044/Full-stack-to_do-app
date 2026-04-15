import express from 'express';
import bcrypt from 'bcrypt';
import passport from '../config/passport.js';
import db from '../config/db.js';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();
const saltRounds = 10;

router.get('/', (req, res) => {
    res.render('register', { error: null });
});

router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

router.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('dashboard');
});

router.get('/unauthorized', (req, res) => {
    res.render('unauthorized');
});
// Register
router.post('/register', async (req, res) => {
    const { username, password } = req.body;

    try {
        const check = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [username]
        );

        if (check.rows.length > 0) {
            return res.render('register', { error: 'User already exists' });;
        }

        bcrypt.hash(password, saltRounds, async (err, hash) => {
            if (err) return res.status(500).send("Error hashing password");

            const result = await db.query(
                "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *",
                [username, hash]
            );

            const user = result.rows[0];

            req.login(user, (err) => {
                if (err) return res.status(500).send("Login failed");
                res.render('dashboard')
            });
        });

    } catch (err) {
        console.log(err);
        res.status(500).send("Server error");
    }
});

// Login
router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) return next(err);

        if (!user) {
            return res.render('login', { error: info.message });
        }

        req.login(user, (err) => {
            if (err) return next(err);
            return res.redirect('/dashboard');
        });

    })(req, res, next);
});

// Logout
router.get('/logout', (req, res) => {
    req.logout(() => {
        res.send("Logged out");
    });
});

export default router;