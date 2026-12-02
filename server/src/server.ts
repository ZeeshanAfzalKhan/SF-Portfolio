import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import contactRouter from './routes/contact.js';

const app = express();
const PORT = Number(process.env.PORT ?? 5000);
const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',').map((o) => o.trim());

// Needed so express-rate-limit sees the real client IP behind Render/Railway proxies.
app.set('trust proxy', 1);
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/contact', contactRouter);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
