import './NoteDetail.css';
import type { Note } from '../services/api';

interface NoteDetailProps {
  note: Note;
  onBack: () => void;
  onDelete: (id: string) => void;
}

function NoteDetail({ note, onBack, onDelete }: NoteDetailProps) {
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
    <div className="note-detail-container">
      <div className="note-detail-header">
        <button className="btn-back" onClick={onBack}>
          ← Back
        </button>
        <button
          className="btn-delete"
          onClick={() => onDelete(note.id)}
        >
          Delete
        </button>
      </div>

      <div className="note-detail-content">
        <div className="note-info">
          <h1>{note.patient_name}</h1>
          <p className="note-timestamp">{formatDate(note.created_at)}</p>
        </div>

        <div className="note-section summary-section">
          <h2>AI Summary</h2>
          <div className="summary-box">
            <p style={{ whiteSpace: 'pre-wrap' }}>{note.ai_summary}</p>
          </div>
        </div>

        <div className="note-section soap-section">
          <h2>SOAP Note</h2>
          <div className="summary-box">
            <p style={{ whiteSpace: 'pre-wrap' }}>{note.soap_note}</p>
          </div>
        </div>

        <div className="note-section transcription-section">
          <h2>Full Transcription</h2>
          <div className="transcription-box">
            <p style={{ whiteSpace: 'pre-wrap' }}>{note.raw_transcription}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NoteDetail;
