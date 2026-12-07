import React, { useState, useRef, useEffect } from 'react';
import { sendMessage } from '../api/travelApi';

const styles = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,5,15,0.75)',
    backdropFilter: 'blur(4px)',
    zIndex: 1000,
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
  },
  window: {
    width: '100%', maxWidth: 760,
    height: '88vh',
    background: 'rgba(2,12,28,0.97)',
    border: '1px solid rgba(0,212,255,0.4)',
    borderBottom: 'none',
    borderRadius: '16px 16px 0 0',
    display: 'flex', flexDirection: 'column',
    animation: 'chat-open 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
    boxShadow: '0 -8px 60px rgba(0,212,255,0.15), inset 0 1px 0 rgba(0,212,255,0.2)',
  },
  header: {
    padding: '16px 24px',
    borderBottom: '1px solid rgba(0,212,255,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: 'rgba(0,212,255,0.03)',
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  statusDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: '#00d4ff', boxShadow: '0 0 8px #00d4ff',
    animation: 'pulse-ring 2s ease-in-out infinite',
  },
  title: {
    fontFamily: 'Orbitron', fontSize: 13, letterSpacing: 3,
    color: '#00d4ff', textTransform: 'uppercase',
  },
  close: {
    background: 'none', border: '1px solid rgba(0,212,255,0.3)',
    color: '#00d4ff', cursor: 'pointer', padding: '6px 14px',
    fontFamily: 'Orbitron', fontSize: 10, letterSpacing: 2, borderRadius: 3,
  },
  messages: {
    flex: 1, overflowY: 'auto', padding: '20px 24px',
    display: 'flex', flexDirection: 'column', gap: 16,
  },
  msgUser: {
    alignSelf: 'flex-end', maxWidth: '72%',
    background: 'rgba(0,212,255,0.08)',
    border: '1px solid rgba(0,212,255,0.3)',
    borderRadius: '12px 12px 2px 12px',
    padding: '10px 16px',
    fontFamily: 'Rajdhani', fontSize: 15, lineHeight: 1.5, color: '#c8eeff',
  },
  msgAgent: {
    alignSelf: 'flex-start', maxWidth: '78%',
    background: 'rgba(0,8,20,0.8)',
    border: '1px solid rgba(0,212,255,0.15)',
    borderRadius: '2px 12px 12px 12px',
    padding: '12px 16px',
    fontFamily: 'Rajdhani', fontSize: 15, lineHeight: 1.6, color: '#c8eeff',
  },
  msgLabel: {
    fontFamily: 'Orbitron', fontSize: 9, letterSpacing: 2,
    color: 'rgba(0,212,255,0.5)', marginBottom: 4,
  },
  footer: {
    padding: '16px 24px',
    borderTop: '1px solid rgba(0,212,255,0.15)',
    display: 'flex', gap: 12, alignItems: 'center',
    background: 'rgba(0,212,255,0.02)',
  },
  micBtn: (active) => ({
    width: 46, height: 46, borderRadius: '50%', flexShrink: 0,
    background: active ? 'rgba(0,212,255,0.2)' : 'rgba(0,212,255,0.05)',
    border: `1px solid ${active ? '#00d4ff' : 'rgba(0,212,255,0.3)'}`,
    boxShadow: active ? '0 0 20px rgba(0,212,255,0.4)' : 'none',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', transition: 'all 0.2s',
  }),
  input: {
    flex: 1,
    background: 'rgba(0,212,255,0.04)',
    border: '1px solid rgba(0,212,255,0.2)',
    borderRadius: 8, padding: '12px 16px',
    fontFamily: 'Rajdhani', fontSize: 15, color: '#c8eeff',
    outline: 'none', resize: 'none', minHeight: 46, maxHeight: 120,
    lineHeight: 1.5,
    caretColor: '#00d4ff',
  },
  sendBtn: {
    width: 46, height: 46, borderRadius: 8, flexShrink: 0,
    background: 'rgba(0,212,255,0.12)',
    border: '1px solid rgba(0,212,255,0.4)',
    color: '#00d4ff', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.2s',
  },
  typing: { display: 'flex', gap: 5, padding: '12px 16px', alignSelf: 'flex-start' },
  dot: (i) => ({
    width: 7, height: 7, borderRadius: '50%', background: '#00d4ff', opacity: 0.3,
    animation: `typing-dot 1.2s ${i * 0.2}s ease-in-out infinite`,
  }),
};

const threadId = `session-${Date.now()}`;

export default function ChatWindow({ onClose, speak, initialQuery }) {
  const [messages, setMessages] = useState([
    { role: 'agent', text: 'System online. I am JARVIS — your personal travel intelligence. Where in the world do you want to go?' }
  ]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const didSendInitial = useRef(false);
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  /* Focus input on open */
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /* Auto-send initial query from suggestion or wake word */
  useEffect(() => {
    if (initialQuery && !didSendInitial.current) {
      didSendInitial.current = true;
      setDraft(initialQuery);
      send(initialQuery);
    }
  // eslint-disable-next-line
  }, []);

  const send = async (text) => {
    const trimmed = (text !== undefined ? text : draft).trim();
    if (!trimmed || loading) return;
    setDraft('');
    setMessages((m) => [...m, { role: 'user', text: trimmed }]);
    setLoading(true);
    try {
      const res = await sendMessage(trimmed, threadId);
      const reply = res.response || 'Processing complete.';
      setMessages((m) => [...m, { role: 'agent', text: reply }]);
      speak(reply);
    } catch {
      setMessages((m) => [...m, { role: 'agent', text: 'Communication link disrupted. Please try again.' }]);
    }
    setLoading(false);
    inputRef.current?.focus();
  };

  /* Send on Enter, newline on Shift+Enter */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const toggleMic = () => {
    if (!SpeechRecognition) return;
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => {
      const t = e.results[0][0].transcript;
      setDraft(t);
      send(t);
    };
    rec.start();
    recognitionRef.current = rec;
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.window}>
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.statusDot} />
            <span style={styles.title}>JARVIS — Travel Intelligence</span>
          </div>
          <button style={styles.close} onClick={onClose}>CLOSE</button>
        </div>

        <div style={styles.messages}>
          {messages.map((m, i) => (
            <div key={i} style={m.role === 'user' ? styles.msgUser : styles.msgAgent}>
              {m.role === 'agent' && <div style={styles.msgLabel}>JARVIS</div>}
              {m.text}
            </div>
          ))}
          {loading && (
            <div style={styles.typing}>
              {[0, 1, 2].map((i) => <div key={i} style={styles.dot(i)} />)}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div style={styles.footer}>
          <button style={styles.micBtn(listening)} onClick={toggleMic}>
            {listening ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 20 }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} style={{
                    width: 3, background: '#00d4ff', borderRadius: 2,
                    animation: `voice-bar 0.6s ${i * 0.1}s ease-in-out infinite`, height: 4,
                  }} />
                ))}
              </div>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="2">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                <line x1="12" y1="19" x2="12" y2="23"/>
                <line x1="8" y1="23" x2="16" y2="23"/>
              </svg>
            )}
          </button>

          <textarea
            ref={inputRef}
            style={styles.input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={listening ? 'Listening...' : 'Type your query or press mic to speak...'}
            rows={1}
            disabled={loading}
          />

          <button style={styles.sendBtn} onClick={() => send()}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}