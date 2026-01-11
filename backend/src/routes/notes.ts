import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { query } from '../database/db';
import { transcribeAudio, generateNoteSummary, generateSoapNote } from '../services/openai';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `audio-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp3|mp4|mpeg|mpga|m4a|wav|webm|ogg|oga/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only audio files are allowed'));
  },
});

router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        n.id, 
        n.patient_id,
        n.raw_transcription, 
        n.ai_summary,
        n.soap_note, 
        n.note_type,
        n.audio_file_path,
        n.created_at,
        p.name as patient_name,
        p.patient_id as patient_patient_id
      FROM notes n
      JOIN patients p ON n.patient_id = p.id
      ORDER BY n.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(`
      SELECT 
        n.*,
        p.patient_id as patient_patient_id,
        p.name as patient_name,
        p.date_of_birth,
        p.gender,
        p.phone,
        p.email,
        p.address
      FROM notes n
      JOIN patients p ON n.patient_id = p.id
      WHERE n.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching note:', error);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

router.post('/', upload.single('audio'), async (req, res) => {
  try {
    const { patient_id, text_input } = req.body;
    const audioFile = req.file;

    if (!patient_id) {
      return res.status(400).json({ error: 'Patient ID is required' });
    }

    let rawTranscription = text_input || '';
    let audioFilePath = null;

    if (audioFile) {
      console.log('Transcribing audio file:', audioFile.filename);
      rawTranscription = await transcribeAudio(audioFile.path);
      audioFilePath = `/uploads/${audioFile.filename}`;
    }

    if (!rawTranscription) {
      return res.status(400).json({ error: 'Either audio file or text input is required' });
    }

    console.log('Generating AI summary...');
    const aiSummary = await generateNoteSummary(rawTranscription);
    
    console.log('Generating SOAP note...');
    const soapNote = await generateSoapNote(rawTranscription);

    const result = await query(
      `INSERT INTO notes (patient_id, raw_transcription, ai_summary, soap_note, audio_file_path, note_type)
       VALUES ($1, $2, $3, $4, $5, 'clinical')
       RETURNING *`,
      [patient_id, rawTranscription, aiSummary, soapNote, audioFilePath]
    );

    const noteResult = await query(`
      SELECT 
        n.*,
        p.name as patient_name,
        p.patient_id as patient_patient_id
      FROM notes n
      JOIN patients p ON n.patient_id = p.id
      WHERE n.id = $1
    `, [result.rows[0].id]);

    res.status(201).json(noteResult.rows[0]);
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ 
      error: 'Failed to create note',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const noteExists = await query('SELECT id FROM notes WHERE id = $1', [id]);
    
    if (noteExists.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    await query('DELETE FROM notes WHERE id = $1', [id]);

    res.status(200).json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ 
      error: 'Failed to delete note',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
