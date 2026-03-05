import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes';

const app = express();
const PORT = 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', apiRouter);

app.listen(PORT, () => {
  console.log(`Family Planner server running on http://localhost:${PORT}`);
});
