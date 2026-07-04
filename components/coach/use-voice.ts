'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/* Minimal Web Speech API typings — not yet in lib.dom for all targets. */
interface SpeechRecognitionResultEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Speech-to-text via the browser's SpeechRecognition.
 * `onFinal` fires once with the finished transcript after the user stops talking.
 */
export function useListening(onFinal: (transcript: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalRef = useRef('');
  const disposedRef = useRef(false);
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  useEffect(() => {
    disposedRef.current = false;
    setSupported(getRecognitionCtor() !== null);
    return () => {
      // Block the trailing onend → onFinal call after unmount.
      disposedRef.current = true;
      finalRef.current = '';
      recognitionRef.current?.abort();
    };
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor || recognitionRef.current) return;

    const recognition = new Ctor();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    finalRef.current = '';

    recognition.onresult = (event) => {
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalRef.current += res[0].transcript;
        } else {
          interimText += res[0].transcript;
        }
      }
      setInterim(interimText || finalRef.current);
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      if (disposedRef.current) return;
      setListening(false);
      setInterim('');
      const transcript = finalRef.current.trim();
      finalRef.current = '';
      if (transcript) onFinalRef.current(transcript);
    };

    recognition.onerror = () => {
      // onend fires after onerror; drop any partial transcript so it isn't sent.
      finalRef.current = '';
      recognitionRef.current = null;
      if (disposedRef.current) return;
      setListening(false);
      setInterim('');
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }, []);

  return { supported, listening, interim, start, stop };
}

/** Text-to-speech via speechSynthesis, with a user-controlled on/off toggle. */
export function useSpeaker() {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const cancel = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    if (!enabledRef.current || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    // Prefer a calm en-US voice when one is available.
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.startsWith('en') && /female|samantha|aria|jenny/i.test(v.name)) ??
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, []);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      if (prev) {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        setSpeaking(false);
      }
      return !prev;
    });
  }, []);

  return { supported, enabled, speaking, toggle, speak, cancel };
}
