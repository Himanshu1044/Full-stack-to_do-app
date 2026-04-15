import express from 'express';
import session from 'express-session';
import passport from './config/passport.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js'; 
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'Frontend', 'views'));

app.use(express.static(path.join(__dirname, '..', 'Frontend', 'public')));

app.use(session({
    secret: process.env.SECRET_WORD,
    resave: false,
    saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/', authRoutes);
app.use('/tasks', taskRoutes);

app.use((req, res) => {
    // Only handle GET nicely
    if (req.method === 'GET') {
        return res.status(404).render('404');
    }

    // For APIs / other methods
    res.status(404).json({ error: 'Not Found' });
});

export default app;