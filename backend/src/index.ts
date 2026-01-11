import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import patientsRouter from './routes/patients';
import notesRouter from './routes/notes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/patients', patientsRouter);
app.use('/api/notes', notesRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
