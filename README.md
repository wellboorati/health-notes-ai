# AI Scribe Notes Management Tool

Full-stack healthcare application for managing clinical notes with AI-powered transcription and summarization.

## Overview

This project allows:
- Create clinical notes from text or audio
- Automatic audio transcription (OpenAI Whisper)
- Generation of structured summaries in SOAP format (GPT-4o-mini)
- View notes with patient information
- 3 pre-registered patients in the database

## Quick Start

### 1. Add your OpenAI key

Edit the `.env` file and add your key:

```bash
OPENAI_API_KEY=sk-your-key-here
```

### 2. Start the application

```bash
docker-compose up --build
```

Wait a few minutes while containers are built and started.

### 3. Access the application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## Tech Stack

- **Backend**: Node.js + TypeScript + Express
- **Frontend**: React + TypeScript + Vite  
- **Database**: PostgreSQL 15
- **AI**: OpenAI API (Whisper-1 + GPT-4o-mini)
- **Container**: Docker + Docker Compose

## Project Structure

```
ai-scribe-notes/
├── backend/
│   ├── src/
│   │   ├── database/          # PostgreSQL connection
│   │   ├── routes/            # API endpoints
│   │   ├── services/          # OpenAI integration
│   │   ├── types/             # TypeScript types
│   │   └── index.ts           # Entry point
│   ├── database/init.sql      # Schema + seed data
│   ├── uploads/               # Audio files
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── services/          # API client
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── docker-compose.yml
└── .env
```

## Features

### Backend API

**GET** `/api/patients` - List all patients  
**GET** `/api/patients/:id` - Get patient by ID  
**GET** `/api/notes` - List all notes  
**GET** `/api/notes/:id` - Get note with patient details  
**POST** `/api/notes` - Create new note (text or audio)

### Frontend

1. **Notes List** - View all clinical notes
2. **Create Note** - Form for text or audio upload
3. **Note Details** - Complete view with SOAP + patient data

## Database

### Pre-registered Patients

- **PT-001**: Maria Silva
- **PT-002**: João Santos  
- **PT-003**: Ana Costa

### Schema

**patients**: id, patient_id, name, date_of_birth, gender, phone, email, address  
**notes**: id, patient_id, raw_transcription, ai_summary, audio_file_path, created_at

## How to Test

1. Access http://localhost:5173
2. Click "Create Note"
3. Select a patient
4. **Text Test**: Type clinical information
5. **Audio Test**: Upload an MP3/WAV file
6. Wait for AI processing
7. View the generated note in SOAP format

## Troubleshooting

### Database connection error
```bash
docker-compose logs postgres
docker-compose restart postgres
```

### Backend doesn't start
```bash
# Check if OpenAI key is configured
docker-compose logs backend
```

### OpenAI API error
- Check if your key is valid
- Check if you have available credits
- Supported audio formats: mp3, wav, m4a, webm, ogg

## Technical Decisions

- **Local Storage**: Audio files saved in `backend/uploads/` (doesn't use S3)
- **SOAP Format**: Standard format for clinical notes (Subjective, Objective, Assessment, Plan)
- **Synchronous Processing**: For MVP, real-time processing
- **Automatic Seed**: 3 patients created automatically on first run
- **Docker**: Isolated and reproducible environment

## Video Walkthrough

Record a 5-10 minute video showing:
1. Project setup
2. Creating note with text
3. Creating note with audio
4. Viewing notes
5. Explanation of architectural decisions

## License

MIT

---

**Project developed for Technical Interview - AI Scribe Notes Management Tool**
