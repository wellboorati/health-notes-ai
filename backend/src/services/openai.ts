import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function transcribeAudio(audioFilePath: string): Promise<string> {
  try {
    const audioStream = fs.createReadStream(audioFilePath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioStream,
      model: 'whisper-1',
      language: 'en',
      response_format: 'text',
    });

    return transcription as string;
  } catch (error) {
    console.error('Error transcribing audio:', error);
    throw new Error('Failed to transcribe audio');
  }
}

export async function generateNoteSummary(transcription: string): Promise<string> {
  try {
    const prompt = `You are a professional medical assistant. Analyze the following clinical consultation transcription and create a brief summary of the consultation.

IMPORTANT: Your response MUST be in English, regardless of the language of the transcription.

Transcription:
${transcription}

Please provide a concise summary (2-3 paragraphs) in English that captures the key points of the consultation.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a medical assistant specialized in clinical documentation. You MUST always respond in English.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 500,
    });

    return completion.choices[0].message.content || transcription;
  } catch (error: any) {
    console.error('Error generating summary:', error);
    console.error('Error details:', error?.message || 'No details available');
    
    return transcription.substring(0, 500) + '...';
  }
}

export async function generateSoapNote(transcription: string): Promise<string> {
  try {
    const prompt = `You are a professional medical assistant. Analyze the following clinical consultation transcription and create a structured clinical note in SOAP format (Subjective, Objective, Assessment, Plan).

IMPORTANT: Your response MUST be in English, regardless of the language of the transcription.

Transcription:
${transcription}

Please format the note clearly and professionally in English, including:
- S (Subjective): Patient's complaints and reported history
- O (Objective): Clinical observations, vital signs mentioned
- A (Assessment): Diagnosis or clinical impression
- P (Plan): Treatment, medications, guidance, and follow-up

If information is not available in the transcription, indicate "Not mentioned".`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a medical assistant specialized in clinical documentation. You MUST always respond in English.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 1000,
    });

    return completion.choices[0].message.content || generateFallbackSoap(transcription);
  } catch (error: any) {
    console.error('Error generating SOAP note:', error);
    console.error('Error details:', error?.message || 'No details available');
    
    return generateFallbackSoap(transcription);
  }
}

function generateFallbackSoap(transcription: string): string {
  return `**CLINICAL NOTE - SOAP Format**

S - SUBJECTIVE:
${transcription.substring(0, 500)}

O - OBJECTIVE:
(Awaiting AI processing)

A - ASSESSMENT:
(Awaiting AI processing)

P - PLAN:
(Awaiting AI processing)

---
NOTE: This is a basic structure. For complete AI analysis, check OpenAI API credits.

Full original text:
${transcription}`;
}
