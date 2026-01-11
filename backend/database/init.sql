CREATE TABLE IF NOT EXISTS patients (
  id SERIAL PRIMARY KEY,
  patient_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20),
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notes (
  id SERIAL PRIMARY KEY,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  raw_transcription TEXT,
  ai_summary TEXT,
  soap_note TEXT,
  note_type VARCHAR(50) DEFAULT 'clinical',
  audio_file_path VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notes_patient_id ON notes(patient_id);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_patients_patient_id ON patients(patient_id);

INSERT INTO patients (patient_id, name, date_of_birth, gender, phone, email, address) 
VALUES 
  ('PT-001', 'Maria Silva', '1965-03-15', 'Female', '(11) 98765-4321', 'maria.silva@email.com', 'Rua das Flores, 123 - São Paulo, SP'),
  ('PT-002', 'João Santos', '1972-07-22', 'Male', '(21) 97654-3210', 'joao.santos@email.com', 'Av. Paulista, 456 - São Paulo, SP'),
  ('PT-003', 'Ana Costa', '1980-11-08', 'Female', '(11) 96543-2109', 'ana.costa@email.com', 'Rua Augusta, 789 - São Paulo, SP')
ON CONFLICT (patient_id) DO NOTHING;
