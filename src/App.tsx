
import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Mic, Square, CheckCircle, AlertCircle } from 'lucide-react';

const CLAUDE_EMBED = "https://claude.site/public/artifacts/b8a52e61-58e5-45da-b8b6-5e6390806bef/embed";

export default function App() {
  const [studentText, setStudentText] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Setup SpeechRecognition if available
    if (typeof window !== 'undefined' && (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }
        setStudentText(prev => prev + finalTranscript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        if (isRecording && !isPaused) {
          recognitionRef.current.start();
        }
      };
    }
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, [isRecording, isPaused]);

  const startRecording = () => {
    if (recognitionRef.current) {
      setStudentText('');
      setAnalysis(null);
      recognitionRef.current.start();
      setIsRecording(true);
      setIsPaused(false);
    } else {
      alert('Speech recognition not supported in this browser. Use Chrome, Edge, or Safari.');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const analyzeText = (text: string) => {
    if (!text.trim()) return;
    const errors: any[] = [];
    const patterns: string[] = [];

    const words = text.toLowerCase().split(/\s+/);
    const phrases: any = {};
    for (let i = 0; i < words.length - 1; i++) {
      const twoWord = words[i] + ' ' + words[i + 1];
      phrases[twoWord] = (phrases[twoWord] || 0) + 1;
    }
    Object.entries(phrases).forEach(([phrase, count]: any) => {
      if (count > 2 && phrase !== 'i am' && phrase !== 'to be' && phrase !== 'i was') {
        errors.push({
          type: 'Repetition',
          original: `"${phrase}" (used ${count} times)`,
          correction: 'Vary your expressions',
          explanation: 'Repeating phrases makes speech monotonous'
        });
        patterns.push('Phrase repetition');
      }
    });

    const fillers = ['you see', 'you know', 'i mean', 'like', 'um', 'uh', 'basically', 'actually'];
    fillers.forEach(filler => {
      const regex = new RegExp('\\b' + filler + '\\b', 'gi');
      const matches = text.match(regex);
      if (matches && matches.length > 1) {
        errors.push({
          type: 'Filler Words',
          original: `"${filler}" (${matches.length}x)`,
          correction: 'Pause instead, or use stronger transitions',
          explanation: 'Fillers weaken your message and reduce confidence'
        });
        patterns.push('Filler words');
      }
    });

    if (/\b(he|she|it|this|that|grammar)\s+are\b/gi.test(text)) {
      errors.push({
        type: 'Subject-Verb Agreement',
        original: 'Using "are" with singular subjects',
        correction: 'Use "is" with he/she/it/this/that',
        explanation: 'Subject and verb must agree in number'
      });
      patterns.push('Subject-verb agreement');
    }
    if (/\b(they|we)\s+is\b/gi.test(text)) {
      errors.push({
        type: 'Subject-Verb Agreement',
        original: 'Using "is" with plural subjects',
        correction: 'Use "are" with they/we',
        explanation: 'Subject and verb must agree in number'
      });
      patterns.push('Subject-verb agreement');
    }

    const sentences = text.split(/[.!?]+/);
    sentences.forEach(sentence => {
      const wordCount = sentence.trim().split(/\s+/).length;
      if (wordCount > 30) {
        errors.push({
          type: 'Run-on Sentence',
          original: `Very long sentence detected (${wordCount} words)`,
          correction: 'Break into 2-3 shorter sentences',
          explanation: 'Long sentences confuse listeners. Aim for 15-20 words per sentence'
        });
        patterns.push('Run-on sentences');
      }
    });

    if (/for (them|you) to.*for (them|you) to/gi.test(text)) {
      errors.push({
        type: 'Redundancy',
        original: 'Repeated phrase structure',
        correction: 'Use simpler expressions like "so they can"',
        explanation: 'Simpler is clearer and more professional'
      });
      patterns.push('Redundancy');
    }

    if (/\b(I am|he is|she is)\s+(teacher|student|engineer|doctor|nurse|manager)\b/gi.test(text)) {
      errors.push({
        type: 'Missing Article',
        original: 'Missing "a" or "an" before job titles',
        correction: 'I am a teacher / He is an engineer',
        explanation: 'Singular countable nouns need "a/an/the"'
      });
      patterns.push('Article errors');
    }

    // create corrected version
    let corrected = text;
    corrected = corrected.replace(/\byou see\b,?\s*/gi, '');
    corrected = corrected.replace(/\byou know\b,?\s*/gi, '');
    corrected = corrected.replace(/\bI mean\b,?\s*/gi, '');
    corrected = corrected.replace(/\buh\b\s*/gi, '');
    corrected = corrected.replace(/\bum\b\s*/gi, '');
    corrected = corrected.replace(/\bbasically\b,?\s*/gi, '');
    corrected = corrected.replace(/\bactually\b,?\s*/gi, '');
    corrected = corrected.replace(/\bgrammar are\b/gi, 'grammar is');
    corrected = corrected.replace(/\b(he|she|it) are\b/gi, '$1 is');
    corrected = corrected.replace(/\b(they|we) is\b/gi, '$1 are');
    corrected = corrected.replace(/for them to know, for them to/gi, 'so they can');
    corrected = corrected.replace(/\s+/g, ' ').trim();

    const analysisResult = {
      original: text,
      errors,
      patterns: Array.from(new Set(patterns)),
      corrected,
      errorCount: errors.length
    };
    setAnalysis(analysisResult);

    // Save progress (very simple): increment practice count in localStorage
    const stats = JSON.parse(localStorage.getItem('ltsc_stats') || '{"sessions":0}') || {sessions:0};
    stats.sessions = stats.sessions + 1;
    stats.last = new Date().toISOString();
    localStorage.setItem('ltsc_stats', JSON.stringify(stats));
  };

  // Text-to-speech for corrected sentence
  const speakCorrected = () => {
    if (!analysis?.corrected) return;
    const utter = new SpeechSynthesisUtterance(analysis.corrected);
    window.speechSynthesis.cancel();
    utter.rate = 0.95;
    utter.pitch = 1.0;
    window.speechSynthesis.speak(utter);
  };

  // Simple accent/fluency score (heuristic)
  const computeScore = (text: string) => {
    if (!text) return null;
    const words = text.trim().split(/\s+/).length;
    const fillers = (text.match(/\b(um|uh|like|you know|you see)\b/gi) || []).length;
    const score = Math.max(40, Math.floor(100 - fillers*6 - Math.max(0,(words/30))*10));
    return score;
  };

  const exampleText = "Okay right now what is on my mind right now is you see everything that I speak to you right now the way we are talking right now everything that I'm speaking to you right now you transcribe everything word by word sentence by sentence so I was wondering can you use this to teach people for them to know for them to really know their English whether their grammar are good whether their sentences are good";

  const hasRecognitionSupport = typeof window !== 'undefined' && ((window as any).webkitSpeechRecognition || (window as any).SpeechRecognition);

  return (
    <div className="container">
      <div className="card header">
        <MessageSquare />
        <div>
          <div className="title">Learn to Speak Clearly</div>
          <div className="subtitle">Speak naturally, see your words, and improve quickly.</div>
        </div>
      </div>

      {!hasRecognitionSupport && (
        <div className="card">
          <strong>⚠️ Speech recognition not supported.</strong>
          <div className="subtitle">Use Chrome, Edge, or Safari for best results.</div>
        </div>
      )}

      <div className="card">
        <h3>Your Speech</h3>
        <div className="output-box" aria-live="polite">
          {studentText || <span className="subtitle">Your transcribed speech will appear here...</span>}
        </div>

        <div className="controls">
          {!isRecording ? (
            <button className="btn btn-primary" onClick={startRecording}><Mic /> Start Speaking</button>
          ) : (
            <button className="btn btn-ghost" onClick={stopRecording}><Square /> Stop</button>
          )}

          {studentText && !isRecording && (
            <>
              <button className="btn btn-primary" onClick={() => analyzeText(studentText)}>Analyze My Speech</button>
              <button className="btn" onClick={() => { setStudentText(''); setAnalysis(null); }}>Clear</button>
            </>
          )}

          {!studentText && !isRecording && (
            <button className="btn" onClick={() => { setStudentText(exampleText); analyzeText(exampleText); }}>Try Example</button>
          )}
        </div>
      </div>

      {analysis && (
        <div>
          <div className="card">
            <h3><CheckCircle /> Improved Version</h3>
            <div className="output-box">{analysis.corrected}</div>
            <div style={{marginTop:10}}>
              <button className="btn btn-primary" onClick={speakCorrected}>🔊 Listen (TTS)</button>
              <span style={{marginLeft:12}} className="badge">Score: {computeScore(studentText)}</span>
            </div>
          </div>

          <div className="card">
            <h3><AlertCircle /> Areas for improvement ({analysis.errorCount})</h3>
            {analysis.errors.length === 0 ? (
              <div style={{background:'#ecfdf5', padding:12, borderRadius:8}}>Great job! No major errors detected.</div>
            ) : (
              analysis.errors.map((err:any, idx:number) => (
                <div key={idx} style={{padding:10, borderLeft:'4px solid #fca5a5', marginBottom:8}}>
                  <strong>{err.type}</strong>
                  <div style={{textDecoration:'line-through', color:'#7f1d1d'}}>{err.original}</div>
                  <div style={{color:'#065f46'}}>{err.correction}</div>
                  <div style={{fontStyle:'italic', color:'#374151'}}>{err.explanation}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="card">
        <h3>Practice Examples (embedded)</h3>
        <div className="iframe-wrap">
          <iframe src={CLAUDE_EMBED} title="Claude Artifact" width="100%" height="100%" frameBorder="0" />
        </div>
      </div>

      <div className="card">
        <h3>Daily Challenge & Progress</h3>
        <p className="subtitle">This demo saves simple progress locally in your browser.</p>
        <ol>
          <li>Do one 30–60s recording and analyze it</li>
          <li>Repeat the corrected sentence 3× out loud</li>
          <li>Come back tomorrow for a new challenge</li>
        </ol>
        <div style={{marginTop:10}} className="subtitle">
          Sessions recorded: {JSON.parse(localStorage.getItem('ltsc_stats') || '{"sessions":0}').sessions}
        </div>
      </div>

      <div className="footer card">
        Built for you — deploy with GitHub + Vercel. After deployment, the app is live at your chosen domain.
      </div>
    </div>
  );
}
