import { useEffect, useRef, useState } from "react";
import { Bot, Mic, Send, Sparkles, Square, Volume2, VolumeX } from "lucide-react";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import useSpeech from "../hooks/useSpeech";

function ChatPanel({ policyId }) {
  const { t, lang, meta } = useLanguage();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const chatEnd = useRef(null);

  const {
    canListen, canSpeak, listening, speaking, voiceError,
    startListening, stopListening, speak, stopSpeaking,
  } = useSpeech(meta.speech);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // sends the question, shows the text answer and reads it aloud
  const send = async (text) => {
    const currentQuestion = text.trim();
    if (!currentQuestion || loading) return;

    stopSpeaking();
    setQuestion("");
    setMessages((prev) => [...prev, { role: "user", text: currentQuestion }]);
    setLoading(true);

    try {
      const response = await api.post("/chat", { policyId, question: currentQuestion, language: lang });
      const answer = response.data.answer;
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
      if (autoRead) speak(answer);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: err.response?.data?.message || t.chatError },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // mic button: fills the box while talking and sends when the sentence ends
  const handleMic = () => {
    if (listening) {
      stopListening();
      return;
    }
    startListening((text, isFinal) => {
      setQuestion(text);
      if (isFinal) send(text);
    });
  };

  const errorText = {
    "mic-unsupported": t.micUnsupported,
    "mic-denied": t.micDenied,
    "no-speech": t.noSpeech,
    "mic-error": t.micError,
    "no-voice": t.noVoice,
  }[voiceError];

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-beige-dark">
      <div className="flex items-center gap-3 bg-beige px-4 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
          <Bot size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold">{t.chatTitle}</h3>
          <span className="text-xs text-muted">{t.chatSubtitle}</span>
        </div>

        {canSpeak && (
          <div className="flex items-center gap-2">
            {speaking && (
              <button
                onClick={stopSpeaking}
                className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white"
              >
                <Square size={12} /> {t.stopSpeaking}
              </button>
            )}
            <button
              onClick={() => {
                if (autoRead) stopSpeaking();
                setAutoRead(!autoRead);
              }}
              title={autoRead ? t.autoReadOn : t.autoReadOff}
              className={`rounded-lg p-2 transition ${
                autoRead ? "bg-primary-light text-primary-dark" : "text-muted hover:bg-beige-dark/40"
              }`}
            >
              {autoRead ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          </div>
        )}
      </div>

      <div className="flex h-80 flex-col gap-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="m-auto max-w-sm text-center">
            <Sparkles size={22} className="mx-auto text-primary" />
            <strong className="mt-2 block">{t.chatEmptyTitle}</strong>
            <p className="mt-1 text-xs text-muted">{t.chatEmptyText}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {t.suggestions.map((q) => (
                <button
                  key={q}
                  onClick={() => setQuestion(q)}
                  className="rounded-full border border-beige-dark px-3 py-1 text-xs transition hover:border-primary hover:bg-primary-light"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex items-end gap-1 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                msg.role === "user" ? "bg-primary text-white" : "bg-beige"
              }`}
            >
              {msg.text}
            </div>
            {msg.role === "assistant" && canSpeak && (
              <button
                onClick={() => speak(msg.text)}
                title={t.listen}
                className="rounded-lg p-1.5 text-muted transition hover:bg-primary-light hover:text-primary-dark"
              >
                <Volume2 size={15} />
              </button>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-1 self-start rounded-2xl bg-beige px-4 py-3">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="h-2 w-2 animate-bounce rounded-full bg-muted"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        )}
        <div ref={chatEnd} />
      </div>

      {errorText && <p className="px-4 pb-2 text-xs font-medium text-accent">{errorText}</p>}

      <form
        className="flex gap-2 border-t border-beige-dark p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(question);
        }}
      >
        <button
          type="button"
          onClick={handleMic}
          title={listening ? t.micStop : t.micStart}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
            listening
              ? "animate-pulse bg-accent text-white"
              : "border border-beige-dark text-primary-dark hover:bg-primary-light"
          }`}
        >
          <Mic size={17} />
        </button>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={listening ? t.listening : t.placeholder}
          disabled={loading}
          className="min-w-0 flex-1 rounded-xl border border-beige-dark bg-beige-light px-4 py-2 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={!question.trim() || loading}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary-dark disabled:opacity-50"
        >
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}

export default ChatPanel;