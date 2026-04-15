import passport from 'passport';
import { Strategy } from 'passport-local';
import bcrypt from 'bcrypt';
import db from './db.js';

passport.use(new Strategy(async (username, password, cb) => {
    try {
        const result = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [username]
        );

        if (result.rows.length === 0) {
            return cb(null, false, { message: 'User not found' });
        }

        const user = result.rows[0];

        bcrypt.compare(password, user.password, (err, isMatch) => {
            if (err) return cb(err);

            if (!isMatch) {
                return cb(null, false, { message: 'Incorrect password' });
            }

            return cb(null, user);
        });

    } catch (err) {
        cb(err);
    }
}));

passport.serializeUser((user, cb) => {
    cb(null, user.id);
});

passport.deserializeUser(async (id, cb) => {
    try {
        const result = await db.query(
            "SELECT * FROM users WHERE id = $1",
            [id]
        );
        cb(null, result.rows[0]);
    } catch (err) {
        cb(err);
    }
});

export default passport;