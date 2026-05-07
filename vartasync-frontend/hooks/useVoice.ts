"use client";

import { useState, useRef, useCallback, useEffect } from "react";

/**
 * useVoice — Browser-native STT + TTS via Web Speech API
 * ========================================================
 * - STT: SpeechRecognition (Chrome/Edge) — continuous, multilingual
 * - TTS: SpeechSynthesis — auto-speaks agent responses
 * - No API keys needed. Works offline for TTS.
 */

interface UseVoiceOptions {
  language?: string;           // BCP-47 tag: "hi-IN", "en-IN", "ta-IN"
  continuous?: boolean;        // Keep listening after each result
  autoSpeak?: boolean;         // Automatically speak agent responses
  onTranscript?: (text: string, isFinal: boolean) => void;
  onListeningChange?: (isListening: boolean) => void;
}

// Map our language codes to BCP-47 for Web Speech API
const LANG_MAP: Record<string, string> = {
  hindi: "hi-IN",
  english: "en-IN",
  hinglish: "hi-IN",  // Hinglish works best with Hindi recognition
  tamil: "ta-IN",
  telugu: "te-IN",
  marathi: "mr-IN",
  gujarati: "gu-IN",
  bengali: "bn-IN",
};

// TTS voice preferences by language
const TTS_LANG_MAP: Record<string, string> = {
  hindi: "hi-IN",
  english: "en-IN",
  hinglish: "hi-IN",
  tamil: "ta-IN",
  telugu: "te-IN",
  marathi: "mr-IN",
  gujarati: "gu-IN",
  bengali: "bn-IN",
};

export function useVoice(options: UseVoiceOptions = {}) {
  const {
    language = "hinglish",
    continuous = true,
    autoSpeak = true,
    onTranscript,
    onListeningChange,
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [interimText, setInterimText] = useState("");

  const recognitionRef = useRef<any | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check browser support
  useEffect(() => {
    const SpeechRecognition = (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);
    synthRef.current = window.speechSynthesis || null;
  }, []);

  // Listen for backend barge-in signal (STOP_PLAYBACK → cancel TTS)
  useEffect(() => {
    const handleStopPlayback = () => {
      if (synthRef.current) {
        synthRef.current.cancel();
        setIsSpeaking(false);
      }
    };
    window.addEventListener("vartasync:stop_playback", handleStopPlayback);
    return () => window.removeEventListener("vartasync:stop_playback", handleStopPlayback);
  }, []);

  // Initialize speech recognition
  const initRecognition = useCallback(() => {
    const SpeechRecognition = (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const recognition = new (SpeechRecognition as new () => SpeechRecognition)();
    recognition.lang = LANG_MAP[language] || "hi-IN";
    recognition.continuous = continuous;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      // ── TRIPLE SAFETY: Ignore ALL mic input while AI is speaking ──
      // This is the most bulletproof way to prevent the infinite loop echo.
      if ((window as any)._isSpeakingRef) {
        setInterimText("");
        return;
      }

      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (interimTranscript) {
        setInterimText(interimTranscript);
        onTranscript?.(interimTranscript, false);
      }

      if (finalTranscript) {
        setInterimText("");
        onTranscript?.(finalTranscript.trim(), true);
      }
    };

    recognition.onstart = () => {
      setIsListening(true);
      onListeningChange?.(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      onListeningChange?.(false);
      // Auto-restart if continuous mode AND we are not currently speaking
      // (isSpeaking check prevents the mic from restarting while TTS is playing)
      if (continuous && recognitionRef.current && !(window as any)._isSpeakingRef) {
        try {
          recognitionRef.current.start();
        } catch {
          // Already started or browser blocked
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setIsListening(false);
        onListeningChange?.(false);
      }
    };

    return recognition;
  }, [language, continuous, onTranscript, onListeningChange]);

  // Start listening
  const startListening = useCallback(() => {
    if (!isSupported) return;

    // Stop any ongoing TTS (barge-in)
    stopSpeaking();

    const recognition = initRecognition();
    if (!recognition) return;

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      console.warn("Recognition already started");
    }
  }, [isSupported, initRecognition]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      const ref = recognitionRef.current;
      recognitionRef.current = null;  // Prevent auto-restart
      ref.stop();
      setIsListening(false);
      onListeningChange?.(false);
    }
  }, [onListeningChange]);

  // Speak text using TTS
  const speak = useCallback((text: string) => {
    if (!synthRef.current || !autoSpeak) return;

    // Cancel any ongoing speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = TTS_LANG_MAP[language] || "hi-IN";
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try to find a matching voice
    const voices = synthRef.current.getVoices();
    const targetLang = TTS_LANG_MAP[language] || "hi-IN";
    const matchingVoice = voices.find(v => v.lang.startsWith(targetLang.split("-")[0]));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      (window as any)._isSpeakingRef = true;
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
      // Add a tiny delay before re-enabling mic to let the echo fade completely
      setTimeout(() => {
        (window as any)._isSpeakingRef = false;
      }, 500);
    };
    
    utterance.onerror = () => {
      setIsSpeaking(false);
      (window as any)._isSpeakingRef = false;
    };

    currentUtteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  }, [language, autoSpeak]);

  // Stop speaking (barge-in support)
  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  }, []);

  // Toggle listening
  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isListening,
    isSpeaking,
    isSupported,
    interimText,
    startListening,
    stopListening,
    toggleListening,
    speak,
    stopSpeaking,
  };
}
