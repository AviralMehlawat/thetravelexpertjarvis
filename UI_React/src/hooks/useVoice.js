import { useState, useEffect, useRef, useCallback } from 'react';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const findBestVoice = () => {
  const voices = window.speechSynthesis.getVoices();
  const preferred = [
    'Samantha', 'Karen', 'Moira', 'Tessa',
    'Google UK English Female',
    'Microsoft Aria Online (Natural)',
    'Microsoft Zira',
  ];
  for (const name of preferred) {
    const match = voices.find((v) => v.name.includes(name));
    if (match) return match;
  }
  return voices.find((v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
    || voices.find((v) => v.lang.startsWith('en'))
    || voices[0]
    || null;
};

export function useVoice({ onTranscript, onWakeWord }) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [supported] = useState(!!SpeechRecognition);
  const recognitionRef = useRef(null);
  const wakeRef = useRef(null);
  const activeRef = useRef(false);
  const restartTimerRef = useRef(null);
  const voiceRef = useRef(null);

  /* Load voices — Chrome loads them async */
  useEffect(() => {
    const load = () => { voiceRef.current = findBestVoice(); };
    load();
    window.speechSynthesis.onvoiceschanged = load;
  }, []);

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voiceRef.current;
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    utterance.volume = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const startListening = useCallback(() => {
    if (!supported || listening) return;
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => onTranscript(e.results[0][0].transcript);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
  }, [supported, listening, onTranscript]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  /* Wake word listener */
  useEffect(() => {
    if (!supported || !onWakeWord) return;

    const WAKE_PHRASES = [
      'hey jarvis', 'hey jarvys', 'hey travis', 'hey davis',
      'hey gervis', 'hey jarview', 'jarvis', 'hey j'
    ];

    const startWake = () => {
      if (activeRef.current) return;
      try {
        const wake = new SpeechRecognition();
        wake.continuous = true;
        wake.interimResults = true;
        wake.lang = 'en-US';
        wake.maxAlternatives = 3;

        wake.onstart = () => { activeRef.current = true; };

        wake.onresult = (e) => {
          const results = Array.from(e.results);
          const allText = results.flatMap((r) =>
            Array.from({ length: r.length }, (_, i) => r[i].transcript)
          ).join(' ').toLowerCase().trim();

          const triggered = WAKE_PHRASES.some((phrase) => allText.includes(phrase));
          if (triggered) onWakeWord();
        };

        wake.onerror = () => {
          activeRef.current = false;
          restartTimerRef.current = setTimeout(startWake, 3000);
        };

        wake.onend = () => {
          activeRef.current = false;
          restartTimerRef.current = setTimeout(startWake, 1000);
        };

        wakeRef.current = wake;
        wake.start();
      } catch {
        activeRef.current = false;
        restartTimerRef.current = setTimeout(startWake, 3000);
      }
    };

    startWake();

    return () => {
      clearTimeout(restartTimerRef.current);
      activeRef.current = true;
      wakeRef.current?.stop();
      wakeRef.current = null;
    };
  }, [supported, onWakeWord]);

  return { listening, speaking, supported, startListening, stopListening, speak };
}