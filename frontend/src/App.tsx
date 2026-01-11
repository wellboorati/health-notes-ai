import { useState, useEffect } from 'react';
import './App.css';
import NotesList from './components/NotesList.tsx';
import NoteDetail from './components/NoteDetail.tsx';
import CreateNote from './components/CreateNote.tsx';
import { getPatients, getNotes, deleteNote } from './services/api.ts';
import type { Patient, Note } from './services/api.ts';

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [view, setView] = useState<'list' | 'detail' | 'create'>('list');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [notesRes, patientsRes] = await Promise.all([
        getNotes(),
        getPatients(),
      ]);
      setNotes(notesRes.data);
      setPatients(patientsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Error loading data. Check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleNoteSelect = (note: Note) => {
    setSelectedNote(note);
    setView('detail');
  };

  const handleCreateNote = () => {
    setView('create');
  };

  const handleNoteCreated = () => {
    loadData();
    setView('list');
  };

  const handleBack = () => {
    setSelectedNote(null);
    setView('list');
  };

  const handleNoteDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(id);
        loadData();
        setView('list');
      } catch (error) {
        console.error('Error deleting note:', error);
        alert('Error deleting note');
      }
    }
  };

  if (loading) {
    return (
      <div className="App">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>🏥 Health Notes - AI Scribe</h1>
        <p>Medical Notes Transcription and Organization System</p>
      </header>

      <main className="app-main">
        {view === 'list' && (
          <NotesList
            notes={notes}
            onNoteSelect={handleNoteSelect}
            onCreateNote={handleCreateNote}
          />
        )}

        {view === 'detail' && selectedNote && (
          <NoteDetail
            note={selectedNote}
            onBack={handleBack}
            onDelete={handleNoteDelete}
          />
        )}

        {view === 'create' && (
          <CreateNote
            patients={patients}
            onBack={handleBack}
            onNoteCreated={handleNoteCreated}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>© 2026 Health Notes</p>
      </footer>
    </div>
  );
}

export default App;
