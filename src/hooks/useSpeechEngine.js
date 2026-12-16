import { useState, useEffect, useRef, useCallback } from 'react';

function normalizeTextForIndianSpeech(rawText) {
  return String(rawText || '')
    .replace(/₹\s*(\d+)/g, '$1 rupees')
    .replace(/\//g, ' or ')
    .replace(/—/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function useSpeechEngine({ voiceConfig, muted, onCommand }) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [activeVoiceLabel, setActiveVoiceLabel] = useState('Default Browser Voice');
  const [speechStatus, setSpeechStatus] = useState('ready'); // 'ready' | 'speaking' | 'error' | 'unsupported'
  const [speechSupported, setSpeechSupported] = useState({
    recognition: false,
    synthesis: false,
  });

  const recognitionRef = useRef(null);
  const voicesRef = useRef([]);
  const onCommandRef = useRef(onCommand);
  const speakTimeoutRef = useRef(null);

  useEffect(() => {
    onCommandRef.current = onCommand;
  }, [onCommand]);

  const pickBestVoiceForMom = useCallback((voices, cfg) => {
    if (!voices || voices.length === 0) return null;
    const preferredLangs = cfg?.preferredLangs || ['en-IN', 'hi-IN'];

    // 1. Try matching preferred regional languages (excluding clearly male names when female Indian English exists)
    for (const langTag of preferredLangs) {
      const langPrefix = langTag.toLowerCase();
      const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (matches.length > 0) {
        const femaleMatch = matches.find((v) =>
          /veena|lekha|heera|aditi|kavya|priya|vani|meera|female|natural|google/i.test(v.name)
        );
        return femaleMatch || matches[0];
      }
    }

    // 2. Any Indian voice by name
    const indianByName = voices.find((v) =>
      /india|veena|lekha|heera|rishi|vani|neerja/i.test(v.name)
    );
    if (indianByName) return indianByName;

    // 3. Natural/Google English female fallback
    const enFemale = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith('en') &&
        /female|samantha|karen|moira|tessa|serena|victoria|google/i.test(v.name)
    );
    if (enFemale) return enFemale;

    const enAny = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    return enAny || voices[0];
  }, []);

  useEffect(() => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    const hasSynth = typeof window !== 'undefined' && 'speechSynthesis' in window;

    setSpeechSupported({
      recognition: Boolean(SpeechRec),
      synthesis: Boolean(hasSynth),
    });

    if (!hasSynth) {
      setSpeechStatus('unsupported');
      return undefined;
    }

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      voicesRef.current = list;
      const chosen = pickBestVoiceForMom(list, voiceConfig);
      if (chosen) {
        setActiveVoiceLabel(`${chosen.name} (${chosen.lang})`);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
      window.speechSynthesis.cancel();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [pickBestVoiceForMom, voiceConfig]);

  // Update active voice label when Mom switches
  useEffect(() => {
    if (voicesRef.current.length > 0) {
      const chosen = pickBestVoiceForMom(voicesRef.current, voiceConfig);
      if (chosen) {
        setActiveVoiceLabel(`${chosen.name} (${chosen.lang})`);
      }
    }
  }, [voiceConfig, pickBestVoiceForMom]);

  const speak = useCallback(
    (text) => {
      if (!text || muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return false;
      }

      try {
        if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
        window.speechSynthesis.cancel();

        // Reload voices if empty on first click
        if (voicesRef.current.length === 0) {
          voicesRef.current = window.speechSynthesis.getVoices() || [];
        }

        const spokenText = normalizeTextForIndianSpeech(text);
        const utterance = new SpeechSynthesisUtterance(spokenText);
        const chosenVoice = pickBestVoiceForMom(voicesRef.current, voiceConfig);

        if (chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang;
          setActiveVoiceLabel(`${chosenVoice.name} (${chosenVoice.lang})`);
        } else {
          utterance.lang = voiceConfig?.lang || 'en-IN';
        }

        utterance.pitch = voiceConfig?.pitch || 1.05;
        utterance.rate = voiceConfig?.rate || 0.96;
        utterance.volume = 1;

        utterance.onstart = () => {
          setIsSpeaking(true);
          setSpeechStatus('speaking');
        };
        utterance.onend = () => {
          setIsSpeaking(false);
          setSpeechStatus('ready');
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          setSpeechStatus('ready');
        };

        // Short delay after cancel() avoids Chrome dropping the utterance silently
        speakTimeoutRef.current = setTimeout(() => {
          try {
            window.speechSynthesis.resume();
            window.speechSynthesis.speak(utterance);
          } catch {
            setIsSpeaking(false);
          }
        }, 45);

        return true;
      } catch {
        setIsSpeaking(false);
        return false;
      }
    },
    [muted, pickBestVoiceForMom, voiceConfig]
  );

  const stopSpeaking = useCallback(() => {
    if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeechStatus('ready');
  }, []);

  const toggleListening = useCallback(() => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRec) return false;

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return true;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = voiceConfig?.lang || 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
      };

      recognition.onresult = (event) => {
        let finalText = '';
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += transcript;
          } else {
            interim += transcript;
          }
        }
        setInterimTranscript(interim);
        if (finalText.trim()) {
          setInterimTranscript('');
          onCommandRef.current?.(finalText.trim());
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
      return true;
    } catch {
      setIsListening(false);
      return false;
    }
  }, [isListening, voiceConfig?.lang]);

  return {
    isListening,
    isSpeaking,
    interimTranscript,
    activeVoiceLabel,
    speechStatus,
    speechSupported,
    speak,
    stopSpeaking,
    toggleListening,
  };
}

export function playKitchenTimerChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [880, 1108.73, 1318.51];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.46);
    });
  } catch {
    // ignore audio restrictions
  }
}
