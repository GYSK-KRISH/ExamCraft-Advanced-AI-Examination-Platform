import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Sparkles, X } from 'lucide-react';
import { askAiTutor } from '../services/huggingfaceService';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

export default function AiTutor({ context }: { context?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', content: 'Greeting student. I am the ExamCraft AI Tutor. How can I help you master your exam concepts today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      // Pass the context to the AI service
      const response = await askAiTutor(userMsg, context);
      setMessages(prev => [...prev, { role: 'bot', content: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'bot', content: 'A conceptual error occurred while processing your query. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 bg-black text-white p-4 rounded-2xl shadow-2xl hover:scale-110 transition-transform z-50 flex items-center gap-2 group"
      >
        <Sparkles className="group-hover:animate-pulse" />
        <span className="font-bold text-sm">AI Tutor</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-28 right-8 w-96 h-[500px] bg-white rounded-3xl shadow-3xl border border-gray-100 flex flex-col z-50 overflow-hidden"
          >
            <div className="p-5 bg-black text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                 <Bot size={20} className="text-blue-400" />
                 <h3 className="font-bold">ExamCraft AI Tutor</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/50">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex gap-3", m.role === 'user' ? "flex-row-reverse" : "")}>
                  <div className={cn(
                    "p-2 rounded-xl shrink-0",
                    m.role === 'user' ? "bg-black text-white" : "bg-blue-100 text-blue-600"
                  )}>
                    {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl max-w-[80%] text-sm leading-relaxed shadow-sm",
                    m.role === 'user' ? "bg-black text-white rounded-tr-none" : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                  )}>
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="p-2 bg-blue-100 text-blue-600 rounded-xl shrink-0">
                    <Bot size={16} />
                  </div>
                  <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none">
                    <Loader2 size={16} className="animate-spin text-gray-400" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 bg-white shadow-inner flex gap-2">
               <input 
                 value={input}
                 onChange={(e) => setInput(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                 placeholder="Ask about a concept..."
                 className="flex-1 bg-gray-100 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black outline-none"
               />
               <button 
                 onClick={handleSend}
                 disabled={loading}
                 className="bg-black text-white p-2 rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50"
               >
                 <Send size={18} />
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
