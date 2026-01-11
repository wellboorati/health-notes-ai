import axios, { InternalAxiosRequestConfig } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response: any) => {
    return response;
  },
  (error: any) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export interface Patient {
  id: string;
  patient_id: string;
  name: string;
  date_of_birth: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
}

export interface Note {
  id: string;
  patient_id: string;
  patient_name: string;
  raw_transcription: string;
  ai_summary: string;
  soap_note: string;
  note_type: string;
  audio_file_path?: string;
  created_at: string;
}

export const getPatients = () => api.get<Patient[]>('/patients');
export const getPatient = (id: string) => api.get<Patient>(`/patients/${id}`);
export const getNotes = () => api.get<Note[]>('/notes');
export const getNote = (id: string) => api.get<Note>(`/notes/${id}`);
export const createNote = (formData: FormData) => api.post<Note>('/notes', formData, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
export const deleteNote = (id: string) => api.delete(`/notes/${id}`);
