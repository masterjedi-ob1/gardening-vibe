'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Send, Loader2, Volume2, VolumeX, History } from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';
import { useListening, useSpeaker } from '@/components/coach/use-voice';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const STARTERS = [
  'What should I do in the garden today?',
  'How are my tomatoes doing?',
  'The Cherokee Purple looks droopy — what’s wrong?',
  'How do I stake my indeterminate tomatoes?',
];

const WELCOME: Message = {
  role: 'assistant',
  content:
    "Hello! I'm the Green Thumb — here to help you and Bill tend your Summer 2026 garden with care and calm. Ask me anything, or tap the microphone and simply speak.",
};

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const speaker = useSpeaker();
  const { supported: micSupported, listening, interim, start, stop } = useListening(
    (transcript) => sendMessage(transcript)
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage(text?: string) {
    const userText = (text ?? input).trim();
    if (!userText || loadingRef.current) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    loadingRef.current = true;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      const reply: string = data.reply ?? data.error ?? 'Something went wrong.';
      setMessages([...newMessages, { role: 'assistant', content: reply }]);
      speaker.speak(reply);
    } catch {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: "I'm having trouble connecting right now. Try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }

  const orbState = listening ? 'listening' : loading ? 'thinking' : 'idle';
  const hasConversation = messages.length > 1;

  return (
    <div className="lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row">
      {/* Voice stage */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-12 lg:py-0 relative">
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between lg:justify-start lg:gap-3">
          <h1 className="font-serif italic text-2xl text-forest-deep">Zen Coach</h1>
          {speaker.supported && (
            <button
              onClick={speaker.toggle}
              aria-pressed={speaker.enabled}
              aria-label={speaker.enabled ? 'Mute spoken replies' : 'Speak replies aloud'}
              className={cn(
                'flex items-center justify-center h-11 w-11 rounded-full transition-colors duration-200 cursor-pointer',
                speaker.enabled
                  ? 'bg-forest text-white shadow-ambient'
                  : 'glass text-ink/60 hover:text-forest'
              )}
            >
              {speaker.enabled ? (
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Mic orb */}
        <div className="flex flex-col items-center gap-8 max-w-md w-full mt-10 lg:mt-0">
          <div className="relative">
            {listening && (
              <span
                className="absolute inset-0 rounded-full bg-wasabi/40 animate-pulse-ring"
                aria-hidden="true"
              />
            )}
            <button
              onClick={() => {
                if (!micSupported) return;
                if (listening) {
                  stop();
                } else {
                  speaker.cancel(); // don't let TTS feed back into the mic
                  start();
                }
              }}
              disabled={!micSupported || loading}
              aria-label={
                !micSupported
                  ? 'Voice input not supported in this browser'
                  : listening
                    ? 'Stop listening'
                    : 'Start voice input'
              }
              className={cn(
                'relative flex items-center justify-center h-36 w-36 md:h-44 md:w-44 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zen-300',
                listening
                  ? 'bg-zen-400/80 text-white shadow-glow scale-105'
                  : 'bg-bamboo/50 text-forest-deep shadow-glow animate-breathe hover:bg-bamboo/70',
                (!micSupported || loading) && 'opacity-50 animate-none cursor-not-allowed'
              )}
            >
              {loading ? (
                <Loader2 className="h-10 w-10 animate-spin" aria-hidden="true" />
              ) : (
                <Mic className="h-10 w-10" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="text-center space-y-2 min-h-[88px]" aria-live="polite">
            <p className="font-serif text-3xl text-forest-deep">
              {orbState === 'listening'
                ? 'Listening…'
                : orbState === 'thinking'
                  ? 'Reflecting…'
                  : 'Speak with the Green Thumb'}
            </p>
            <p className="text-ink/55 text-sm leading-relaxed">
              {listening && interim
                ? `“${interim}”`
                : micSupported
                  ? 'Ask about plant care, mindful routines, or simply share your garden thoughts.'
                  : 'Voice input needs Chrome, Edge, or Safari — the keyboard below works everywhere.'}
            </p>
          </div>

          {/* Suggestion chips */}
          {!hasConversation && (
            <div className="flex flex-wrap justify-center gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="glass-tint text-xs font-semibold text-zen-800 rounded-full px-4 py-2.5 hover:bg-zen-100/80 transition-colors duration-200 cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Text input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="w-full flex items-center gap-2 glass-strong rounded-full pl-5 pr-2 py-2 shadow-ambient"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question instead…"
              aria-label="Message the Green Thumb"
              className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-ink/35 min-w-0"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex items-center justify-center h-10 w-10 rounded-full bg-forest text-white hover:bg-forest-deep transition-colors duration-200 disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>

      {/* Session log */}
      <section
        aria-label="Session log"
        className="lg:w-[26rem] xl:w-[30rem] lg:h-full flex flex-col glass border-t lg:border-t-0 lg:border-l border-white/60 px-5 py-6 lg:overflow-hidden"
      >
        <h2 className="font-serif text-xl text-forest-deep flex items-center gap-2 px-1">
          <History className="h-5 w-5 text-zen-600" aria-hidden="true" />
          Session Log
        </h2>

        <div className="flex-1 lg:overflow-y-auto mt-5 space-y-4 pr-1" aria-live="polite">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn('flex gap-2.5', msg.role === 'user' && 'justify-end')}
            >
              {msg.role === 'assistant' && (
                <span
                  className="flex items-center justify-center h-8 w-8 rounded-full bg-zen-100 text-forest shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  <LogoMark className="h-4 w-4" />
                </span>
              )}
              <div
                className={cn(
                  'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap',
                  msg.role === 'user'
                    ? 'bg-forest text-white rounded-br-sm'
                    : 'glass-strong text-ink/85 rounded-bl-sm'
                )}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-2.5">
              <span
                className="flex items-center justify-center h-8 w-8 rounded-full bg-zen-100 text-forest shrink-0"
                aria-hidden="true"
              >
                <LogoMark className="h-4 w-4" />
              </span>
              <div
                className="glass-strong rounded-2xl rounded-bl-sm px-4 py-3"
                role="status"
                aria-label="The Green Thumb is thinking"
              >
                <span className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-zen-400 animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </section>
    </div>
  );
}
