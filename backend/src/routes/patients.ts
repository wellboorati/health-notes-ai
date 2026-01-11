import { Router } from 'express';
import { query } from '../database/db';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const result = await query(
      'SELECT id, patient_id, name, date_of_birth, gender, phone, email, address, created_at FROM patients ORDER BY name'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'SELECT id, patient_id, name, date_of_birth, gender, phone, email, address, created_at FROM patients WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({ error: 'Failed to fetch patient' });
  }
});

export default router;
