import { useState, useRef } from 'react';
import './CreateNote.css';
import { createNote, Patient } from '../services/api';

interface CreateNoteProps {
  patients: Patient[];
  onBack: () => void;
  onNoteCreated: () => void;
}

function CreateNote({ patients, onBack, onNoteCreated }: CreateNoteProps) {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [inputType, setInputType] = useState<'text' | 'audio' | 'record'>('text');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [textInput, setTextInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Error accessing microphone. Check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const clearRecording = () => {
    setRecordedBlob(null);
    setRecordingTime(0);
    chunksRef.current = [];
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPatient) {
      alert('Please select a patient');
      return;
    }

    if (inputType === 'audio' && !audioFile) {
      alert('Please select an audio file');
      return;
    }

    if (inputType === 'record' && !recordedBlob) {
      alert('Please record audio first');
      return;
    }

    if (inputType === 'text' && !textInput.trim()) {
      alert('Please enter the note text');
      return;
    }

    setUploading(true);
    setProgress('Sending data...');

    try {
      const formData = new FormData();
      formData.append('patient_id', selectedPatient);

      if (inputType === 'audio' && audioFile) {
        formData.append('audio', audioFile);
        setProgress('Transcribing audio with Whisper...');
      } else if (inputType === 'record' && recordedBlob) {
        const recordedFile = new File([recordedBlob], `recording-${Date.now()}.webm`, { type: 'audio/webm' });
        formData.append('audio', recordedFile);
        setProgress('Transcribing audio with Whisper...');
      } else if (inputType === 'text') {
        formData.append('text_input', textInput);
        setProgress('Processing text...');
      }

      setProgress('Generating structured note with GPT...');
      
      const response = await createNote(formData);
      
      if (response.status === 201) {
        setProgress('Note created successfully! ✓');
        setTimeout(() => {
          onNoteCreated();
        }, 1000);
      }
    } catch (error: any) {
      console.error('Error creating note:', error);
      const errorMessage = error.response?.data?.error || 'Error creating note';
      alert(errorMessage);
      setProgress('');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="create-note-container">
      <div className="create-note-header">
        <button className="btn-back" onClick={onBack} disabled={uploading}>
          ← Back
        </button>
        <h2>New Clinical Note</h2>
      </div>

      <form className="create-note-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="patient">Patient</label>
          <select
            id="patient"
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            disabled={uploading}
            required
          >
            <option value="">Select a patient</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Input Type</label>
          <div className="input-type-toggle">
            <button
              type="button"
              className={inputType === 'text' ? 'active' : ''}
              onClick={() => setInputType('text')}
              disabled={uploading}
            >
              📝 Text
            </button>
            <button
              type="button"
              className={inputType === 'audio' ? 'active' : ''}
              onClick={() => setInputType('audio')}
              disabled={uploading}
            >
              🎤 Upload
            </button>
            <button
              type="button"
              className={inputType === 'record' ? 'active' : ''}
              onClick={() => setInputType('record')}
              disabled={uploading}
            >
              🎙️ Recording
            </button>
          </div>
        </div>

        {inputType === 'text' ? (
          <div className="form-group">
            <label htmlFor="textInput">Consultation Text</label>
            <textarea
              id="textInput"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Type or paste the medical consultation text here..."
              rows={10}
              disabled={uploading}
              required
            />
            <small className="help-text">
              Enter the consultation content and AI will organize it in SOAP format
            </small>
          </div>
        ) : inputType === 'audio' ? (
          <div className="form-group">
            <label htmlFor="audio">Audio File</label>
            <div className="file-input-wrapper">
              <input
                type="file"
                id="audio"
                accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
                onChange={handleFileChange}
                disabled={uploading}
                required
              />
              {audioFile && (
                <div className="file-info">
                  <span className="file-name">📎 {audioFile.name}</span>
                  <span className="file-size">
                    {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              )}
            </div>
            <small className="help-text">
              Accepted formats: MP3, WAV, M4A, OGG, WebM (max 25MB)
            </small>
          </div>
        ) : (
          <div className="form-group">
            <label>Audio Recorder</label>
            <div className="recorder-container">
              {!recordedBlob ? (
                <>
                  <div className="recorder-controls">
                    {!isRecording ? (
                      <button
                        type="button"
                        className="btn-record"
                        onClick={startRecording}
                        disabled={uploading}
                      >
                        ● Record
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn-recording"
                          disabled
                        >
                          ● Recording...
                        </button>
                        <button
                          type="button"
                          className="btn-stop"
                          onClick={stopRecording}
                        >
                          ⏹ Stop
                        </button>
                      </>
                    )}
                  </div>
                  {isRecording && (
                    <div className="recording-timer">
                      🎙️ {formatTime(recordingTime)}
                    </div>
                  )}
                </>
              ) : (
                <div className="recorded-audio">
                  <div className="audio-info">
                    <span>✅ Audio recorded ({formatTime(recordingTime)})</span>
                    <audio controls src={URL.createObjectURL(recordedBlob)} />
                  </div>
                  <button
                    type="button"
                    className="btn-clear-recording"
                    onClick={clearRecording}
                    disabled={uploading}
                  >
                    🗑️ Record Again
                  </button>
                </div>
              )}
            </div>
            <small className="help-text">
              Click "Record" and allow microphone access
            </small>
          </div>
        )}

        {uploading && (
          <div className="upload-progress">
            <div className="spinner"></div>
            <p>{progress}</p>
          </div>
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="btn-submit"
            disabled={
              uploading || 
              !selectedPatient || 
              (inputType === 'text' && !textInput.trim()) ||
              (inputType === 'audio' && !audioFile) ||
              (inputType === 'record' && !recordedBlob)
            }
          >
            {uploading ? 'Processing...' : 'Create Note'}
          </button>
        </div>

        <div className="info-box">
          <h3>How it works</h3>
          <ol>
            <li>Select the consultation patient</li>
            <li>Choose between text, audio input or recording an audio</li>
            <li>
              {inputType === 'audio' 
                ? 'Audio will be automatically transcribed using Whisper' 
                : 'Type or paste the consultation text'}
            </li>
            <li>AI will organize the note in SOAP format using GPT-4o-mini</li>
            <li>You can review the generated note</li>
          </ol>
        </div>
      </form>
    </div>
  );
}

export default CreateNote;
