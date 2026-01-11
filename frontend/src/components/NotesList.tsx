import './NotesList.css';
import type { Note } from '../services/api';

interface NotesListProps {
  notes: Note[];
  onNoteSelect: (note: Note) => void;
  onCreateNote: () => void;
}

function NotesList({ notes, onNoteSelect, onCreateNote }: NotesListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="notes-list-container">
      <div className="notes-list-header">
        <h2>📋 Clinical Notes</h2>
        <button className="btn-create" onClick={onCreateNote}>
          ➕ New Note
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="empty-state">
          <p>No notes found</p>
          <p className="empty-subtitle">Click "New Note" to get started</p>
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <div
              key={note.id}
              className="note-card"
              onClick={() => onNoteSelect(note)}
            >
              <div className="note-card-header">
                <h3>{note.patient_name}</h3>
                <span className="note-date">{formatDate(note.created_at)}</span>
              </div>
              <p className="note-summary">
                {note.ai_summary ? note.ai_summary.substring(0, 150) + '...' : 'No summary available'}
              </p>
              <div className="note-card-footer">
                <span className="view-details">View details →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotesList;
