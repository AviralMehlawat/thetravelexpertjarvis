import React, { useState, useCallback, useEffect } from 'react';
import './index.css';
import ArcReactor from './components/ArcReactor';
import ChatWindow from './components/ChatWindow';
import { useVoice } from './hooks/useVoice';

const suggestions = [
  { icon: '◈', label: 'Best Winter Escapes', query: 'Best travel destinations for winter season with cheap flights' },
  { icon: '◈', label: 'Budget Destinations', query: 'Top budget travel destinations under $1000 total' },
  { icon: '◈', label: 'Beach Getaways', query: 'Best tropical beach destinations right now' },
  { icon: '◈', label: 'Europe on a Budget', query: 'Cheapest European cities to visit with flight deals' },
  { icon: '◈', label: 'Adventure Travel', query: 'Best adventure travel destinations for thrill seekers' },
  { icon: '◈', label: 'Plan My Itinerary', query: 'Help me plan a full travel itinerary' },
];

const dataPoints = ['LAT 28.6N', 'LON 77.2E', 'ALT 216M', 'SYS ONLINE', 'AI CORE ACTIVE'];

export default function App() {
  const [chatOpen, setChatOpen] = useState(false);
  const [activated, setActivated] = useState(false);
  const [initQuery, setInitQuery] = useState('');
  const [dataIdx, setDataIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setDataIdx((i) => (i + 1) % dataPoints.length), 2200);
    return () => clearInterval(t);
  }, []);

  const openChat = useCallback((query = '') => {
    setInitQuery(query);
    setActivated(true);
    setTimeout(() => setChatOpen(true), 400);
  }, []);

  const { listening, speaking, speak } = useVoice({
    onTranscript: (t) => openChat(t),
    onWakeWord: () => openChat(),
  });

  const handleSuggestion = (query) => openChat(query);

  return (
    <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', overflow: 'hidden' }}>

      {/* Ambient data streams */}
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{
          position: 'fixed',
          left: `${10 + i * 16}%`,
          top: '-20%',
          width: 1,
          height: '120vh',
          background: 'linear-gradient(to bottom, transparent, rgba(0,212,255,0.08), transparent)',
          animation: `data-stream ${5 + i * 1.5}s ${i * 0.8}s linear infinite`,
          pointerEvents: 'none',
        }} />
      ))}

      {/* Corner HUD brackets */}
      {['top:16px;left:16px', 'top:16px;right:16px', 'bottom:16px;left:16px', 'bottom:16px;right:16px'].map((pos, i) => (
        <div key={i} style={{
          position: 'fixed',
          ...Object.fromEntries(pos.split(';').map(p => p.split(':'))),
          width: 40, height: 40,
          borderTop: i < 2 ? '1px solid rgba(0,212,255,0.4)' : 'none',
          borderBottom: i >= 2 ? '1px solid rgba(0,212,255,0.4)' : 'none',
          borderLeft: i % 2 === 0 ? '1px solid rgba(0,212,255,0.4)' : 'none',
          borderRight: i % 2 !== 0 ? '1px solid rgba(0,212,255,0.4)' : 'none',
          pointerEvents: 'none',
        }} />
      ))}

      {/* Live data ticker */}
      <div style={{
        position: 'fixed', top: 28, left: '50%', transform: 'translateX(-50%)',
        fontFamily: 'Orbitron', fontSize: 9, letterSpacing: 3,
        color: 'rgba(0,212,255,0.45)', pointerEvents: 'none',
        animation: 'flicker 8s infinite',
      }}>
        {dataPoints[dataIdx]}
      </div>

      {/* Main layout */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', minHeight: '100vh',
        padding: '60px 24px 40px',
        gap: 0,
      }}>

        {/* Arc Reactor */}
        <div style={{
          marginBottom: 32,
          animation: 'slide-up 0.8s 0.1s both',
          cursor: 'pointer',
        }} onClick={() => openChat()}>
          <ArcReactor size={200} active={activated} listening={listening} />
        </div>

        {/* Subtitle */}
        <div style={{
          fontFamily: 'Orbitron', fontSize: 10, letterSpacing: 5,
          color: 'rgba(0,212,255,0.5)', textTransform: 'uppercase',
          marginBottom: 8, animation: 'slide-up 0.8s 0.2s both',
        }}>
          Your Personal Customised Best Suggestions
        </div>

        {/* Main Title */}
        <h1 style={{
          fontFamily: 'Orbitron', fontWeight: 900,
          fontSize: 'clamp(28px, 5vw, 52px)',
          color: '#c8eeff',
          textAlign: 'center', letterSpacing: 4,
          textShadow: '0 0 40px rgba(0,212,255,0.5)',
          animation: 'slide-up 0.8s 0.3s both, flicker 12s 2s infinite',
          lineHeight: 1.2, marginBottom: 6,
        }}>
          THE EPIC<br />
          <span style={{ color: '#00d4ff' }}>TRAVEL AGENT</span>
        </h1>

        {/* Wake word prompt */}
        <div style={{
          fontFamily: 'Rajdhani', fontSize: 16, letterSpacing: 2,
          color: 'rgba(0,212,255,0.45)', marginBottom: 48,
          animation: 'slide-up 0.8s 0.4s both',
        }}>
          Say{' '}
          <span style={{
            color: '#00d4ff', fontFamily: 'Orbitron', fontSize: 14,
            background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.3)',
            padding: '2px 10px', borderRadius: 4,
          }}>
            HEY JARVIS
          </span>
          {' '}to activate
        </div>

        {/* Divider line */}
        <div style={{
          width: '100%', maxWidth: 640, height: 1,
          background: 'linear-gradient(to right, transparent, rgba(0,212,255,0.3), transparent)',
          marginBottom: 36, animation: 'slide-up 0.8s 0.5s both',
        }} />

        {/* Suggestion grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12, width: '100%', maxWidth: 680,
          animation: 'slide-up 0.8s 0.6s both',
        }}>
          {suggestions.map((s, i) => (
            <button key={i} onClick={() => handleSuggestion(s.query)} style={{
              background: 'rgba(0,18,35,0.7)',
              border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: 8, padding: '14px 16px',
              color: '#c8eeff', cursor: 'pointer',
              fontFamily: 'Rajdhani', fontSize: 14, letterSpacing: 1,
              textAlign: 'left', transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', gap: 10,
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(0,212,255,0.6)';
                e.currentTarget.style.background = 'rgba(0,212,255,0.08)';
                e.currentTarget.style.boxShadow = '0 0 16px rgba(0,212,255,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(0,212,255,0.2)';
                e.currentTarget.style.background = 'rgba(0,18,35,0.7)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span style={{ color: '#00d4ff', fontSize: 16 }}>{s.icon}</span>
              {s.label}
            </button>
          ))}
        </div>

        {/* Status bar */}
        <div style={{
          marginTop: 48, display: 'flex', gap: 24, alignItems: 'center',
          fontFamily: 'Orbitron', fontSize: 9, letterSpacing: 2,
          color: 'rgba(0,212,255,0.35)',
          animation: 'slide-up 0.8s 0.7s both',
        }}>
          <span style={{ color: listening ? '#00d4ff' : 'inherit', textShadow: listening ? '0 0 8px #00d4ff' : 'none' }}>
            {listening ? '● LISTENING' : '○ STANDBY'}
          </span>
          <span>|</span>
          <span style={{ color: speaking ? '#ff6b35' : 'inherit' }}>
            {speaking ? '● SPEAKING' : '○ VOICE READY'}
          </span>
          <span>|</span>
          <span>SYS v2.4.1</span>
        </div>
      </div>

      {chatOpen && (
        <ChatWindow
          onClose={() => { setChatOpen(false); setActivated(false); }}
          speak={speak}
          initialQuery={initQuery}
        />
      )}
    </div>
  );
}
