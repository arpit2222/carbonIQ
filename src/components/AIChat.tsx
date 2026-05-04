import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, ChevronUp, Send, Sparkles } from 'lucide-react';
import { callAzureAI } from '../utils/azureAI';
import { buildSmartPrompt } from '../utils/promptBuilder';
import { LoadingSpinner } from './LoadingSpinner';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

export function AIChat({ walletAddress, initialContext }: { walletAddress: string; initialContext?: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(
    initialContext ? [{ role: 'assistant', content: initialContext }] : []
  );

  const visibleMessages = useMemo(() => messages.slice(-3), [messages]);

  async function handleSend() {
    if (!input.trim() || loading) return;
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);
    const response = await callAzureAI(buildSmartPrompt(walletAddress), userMessage, 220);
    setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    setLoading(false);
  }

  return (
    <div className="fixed bottom-4 right-4 z-30 w-[min(92vw,380px)]">
      <AnimatePresence>
        {!open ? (
          <motion.button
            key="collapsed"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setOpen(true)}
            className="ml-auto inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-[#132019] px-4 py-3 text-sm font-semibold text-emerald-200 shadow-xl shadow-black/30"
          >
            <Bot className="h-4 w-4" />
            Ask CarbonIQ AI
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#1a2e1f] shadow-2xl shadow-black/40"
          >
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
              <div className="flex items-center gap-2 text-emerald-300">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-semibold">CarbonIQ AI</span>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-full p-1 text-slate-300 hover:bg-white/5">
                <ChevronUp className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 space-y-3 overflow-y-auto px-4 py-4">
              {visibleMessages.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Ask for market guidance, methodology explanation, or a summary of your carbon potential.
                </p>
              ) : (
                visibleMessages.map((message, idx) => (
                  <div
                    key={`${message.role}-${idx}`}
                    className={`rounded-2xl px-3 py-2 text-sm ${
                      message.role === 'user'
                        ? 'ml-auto max-w-[85%] bg-emerald-500 text-[#071009]'
                        : 'max-w-[95%] border border-white/5 bg-[#132019] text-slate-100'
                    }`}
                  >
                    {message.content}
                  </div>
                ))
              )}
              {loading && (
                <div className="rounded-2xl border border-white/5 bg-[#132019] px-3 py-2">
                  <LoadingSpinner />
                </div>
              )}
            </div>
            <div className="flex gap-2 border-t border-white/5 p-3">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => (e.key === 'Enter' ? handleSend() : null)}
                placeholder="Ask about credits, market fit, or methodology..."
                className="min-w-0 flex-1 rounded-xl border border-white/5 bg-[#0f1a13] px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-500/40"
              />
              <button
                onClick={handleSend}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-[#071009]"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
