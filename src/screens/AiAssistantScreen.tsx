import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';
import type { ChatMessage } from '@/types';
import { askCropAdvisor } from '@/services/agriVisionService';

const SUGGESTIONS = [
  'What disease is affecting my tomatoes?',
  'How do I prevent early blight?',
  'Best natural treatment for leaf spots?',
  'When should I scan my crops?',
];

export function AiAssistantScreen() {
  const { user } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-0',
      role: 'assistant',
      text: `Hello ${user?.fullName ?? 'there'}! I am your AI crop assistant. Ask me about crop diseases, treatments, or prevention tips.`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const reply = await askCropAdvisor(text);
      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        text: reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        text: error instanceof Error ? error.message : 'I could not reach the AI advisor. Please try again.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="screen-container pb-24 flex flex-col" style={{ height: '100vh' }}>
      <ScreenHeader title="AI Assistant" />

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4 no-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            {msg.role === 'assistant' && (
              <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center shrink-0 mr-2.5">
                <Sparkles className="w-4.5 h-4.5 text-primary-600" />
              </div>
            )}
            <div
              className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-primary-600 text-white rounded-br-md'
                  : 'bg-white border border-neutral-200 text-neutral-700 rounded-bl-md'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="px-5 pb-3">
          <p className="text-xs text-neutral-400 mb-2 flex items-center gap-1.5">
            <MessageCircle className="w-3.5 h-3.5" />
            Suggested questions
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="px-3.5 py-2 rounded-full bg-white border border-neutral-200 text-xs font-medium text-neutral-600 active:scale-95 transition-transform"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-5 py-3 bg-white border-t border-neutral-100">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void sendMessage(input)}
            placeholder="Ask about your crops..."
            className="flex-1 bg-neutral-100 border border-neutral-200 rounded-full px-4 py-3 text-sm text-neutral-900 placeholder-neutral-400 outline-none focus:border-primary-400 focus:bg-white"
          />
          <button
            onClick={() => void sendMessage(input)}
            disabled={!input.trim() || isSending}
            className="w-11 h-11 rounded-full bg-primary-600 text-white flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50 shrink-0"
            aria-label="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
