import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { checkDatabaseConnection } from './db.js';
import authRouter from './routes/auth.js';
import contactsRouter from './routes/contacts.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    const dbOk = await checkDatabaseConnection();
    res.json({ status: 'ok', database: dbOk ? 'connected' : 'error' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(503).json({ status: 'error', database: 'disconnected', message });
  }
});

app.use('/auth', authRouter);
app.use('/contacts', contactsRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
