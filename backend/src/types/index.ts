export interface Patient {
  id: number;
  patient_id: string;
  name: string;
  date_of_birth: Date;
  gender?: string;
  phone?: string;
  email?: string;
  address?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Note {
  id: number;
  patient_id: number;
  raw_transcription?: string;
  ai_summary?: string;
  note_type: string;
  audio_file_path?: string;
  created_at: Date;
  updated_at: Date;
}

export interface NoteWithPatient extends Note {
  patient_name: string;
  patient_patient_id: string;
}
