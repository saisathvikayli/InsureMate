import { useCallback, useEffect, useRef, useState } from "react";

const Recognition =
  typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

// removes markdown symbols so they are not read out loud
const cleanForSpeech = (text) => text.replace(/[*#`_>]/g, "").replace(/\s+/g, " ").trim();

function useSpeech(speechLang) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const recognition = useRef(null);
  const voices = useRef([]);

  const canListen = Boolean(Recognition);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  // chrome loads the voice list a little late
  useEffect(() => {
    if (!canSpeak) return;
    const load = () => {
      voices.current = window.speechSynthesis.getVoices();
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, [canSpeak]);

  // stop the mic and the voice when the language changes or the chat closes
  useEffect(() => {
    return () => {
      recognition.current?.abort();
      if (canSpeak) window.speechSynthesis.cancel();
    };
  }, [speechLang, canSpeak]);

  const stopSpeaking = useCallback(() => {
    if (canSpeak) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [canSpeak]);

  const stopListening = useCallback(() => {
    recognition.current?.stop();
  }, []);

  // onText gets the live text and true when the sentence is final
  const startListening = useCallback(
    (onText) => {
      if (!Recognition) {
        setVoiceError("mic-unsupported");
        return;
      }
      stopSpeaking();
      setVoiceError("");

      const rec = new Recognition();
      rec.lang = speechLang;
      rec.interimResults = true;
      rec.continuous = false;

      rec.onstart = () => setListening(true);
      rec.onresult = (e) => {
        let text = "";
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
        onText(text, e.results[e.results.length - 1].isFinal);
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") setVoiceError("mic-denied");
        else if (e.error === "no-speech") setVoiceError("no-speech");
        else if (e.error !== "aborted") setVoiceError("mic-error");
      };
      rec.onend = () => setListening(false);

      recognition.current = rec;
      rec.start();
    },
    [speechLang, stopSpeaking]
  );

  const speak = useCallback(
    (text) => {
      if (!canSpeak) return;
      setVoiceError("");

      // find a voice for this language, exact match first
      const base = speechLang.split("-")[0];
      const voice =
        voices.current.find((v) => v.lang.replace("_", "-") === speechLang) ||
        voices.current.find((v) => v.lang.toLowerCase().startsWith(base));

      if (!voice) {
        setVoiceError("no-voice");
        return;
      }

      window.speechSynthesis.cancel();

      // read sentence by sentence, long text gets cut off in chrome otherwise
      const sentences = (cleanForSpeech(text).match(/[^.!?।]+[.!?।]*/g) || []).filter((s) => s.trim());
      sentences.forEach((sentence, i) => {
        const utterance = new SpeechSynthesisUtterance(sentence.trim());
        utterance.voice = voice;
        utterance.lang = voice.lang;
        if (i === sentences.length - 1) utterance.onend = () => setSpeaking(false);
        utterance.onerror = (e) => {
          if (e.error !== "interrupted" && e.error !== "canceled") setSpeaking(false);
        };
        window.speechSynthesis.speak(utterance);
      });
      setSpeaking(true);
    },
    [canSpeak, speechLang]
  );

  return {
    canListen,
    canSpeak,
    listening,
    speaking,
    voiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}

export default useSpeech;