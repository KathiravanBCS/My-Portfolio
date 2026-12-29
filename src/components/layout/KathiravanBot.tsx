'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { person } from "@/config";
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useTheme } from 'next-themes';
import { useFloatingWindow, type ResizeDir } from './useFloatingWindow';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle, X, Send, ChevronRight,
  Cpu, Zap, Briefcase, Mail, Sparkles, RefreshCw,
} from 'lucide-react';

const AVATAR_SRC = person.avatar;

const QUICK_QUESTIONS = [
  { text: 'What technologies does Kathiravan work with?', icon: Cpu, label: 'Tech Stack' },
  { text: 'Tell me about recent projects', icon: Zap, label: 'Projects' },
  { text: "What is Kathiravan's professional background?", icon: Briefcase, label: 'Experience' },
  { text: 'How can I contact Kathiravan?', icon: Mail, label: 'Contact' },
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant' as const,
  parts: [{
    type: 'text' as const,
    text: "Hi! I'm KathiravanBot, Kathiravan V's AI portfolio assistant.\n\nAsk me about his projects, tech stack, experience, or how to get in touch.\n\nI can also forward your message directly to Kathiravan if you share your email and query.",
  }],
  createdAt: new Date(),
};

export default function KathiravanBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [input, setInput] = useState('');
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastScrollTime = useRef(0);

  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  const { messages, sendMessage, status, error, clearError } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });

  const isLoading = status === 'submitted' || status === 'streaming';
  const displayMessages = messages.length === 0 ? [WELCOME_MESSAGE] : messages;

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 768px)');
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (!isOpen) setIsKeyboardVisible(false);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current && isMobile === false) {
      inputRef.current.focus();
    }
  }, [isOpen, isMobile]);

  const scrollToBottomIfNear = useCallback(() => {
    const now = Date.now();
    if (now - lastScrollTime.current < 500) return;
    lastScrollTime.current = now;
    const el = messagesContainerRef.current;
    if (!el) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 100) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (status === 'streaming') scrollToBottomIfNear();
  }, [status, scrollToBottomIfNear]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed && trimmed.length <= 1000) {
      if (error) clearError();
      sendMessage({ text: trimmed });
      setInput('');
    }
  };

  const handleReset = () => window.location.reload();

  const isMobileViewport = isMobile === true;
  // On desktop the window can be dragged by its header and resized from any edge.
  const floating = useFloatingWindow(isMobile === false);
  const rect = isMobile === false ? floating.rect : null;

  const chatWindowClass = [
    'fixed z-[10001] flex flex-col border backdrop-blur-2xl transition-colors',
    isLight
      ? 'border-gray-200 bg-white/95 shadow-[0_35px_80px_rgba(0,0,0,0.15)] ring-1 ring-gray-200/50'
      : 'border-white/10 bg-gray-950/95 shadow-[0_35px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/5',
    isMobileViewport
      ? `${isKeyboardVisible ? 'bottom-2' : 'bottom-36'} left-4 right-4`
      : rect
        ? ''
        : 'bottom-20 right-4 md:right-6 h-[480px] w-[340px]',
    floating.active ? 'select-none' : '',
  ].join(' ');

  const chatWindowStyle = isMobileViewport
    ? {
        height: isKeyboardVisible ? '60dvh' : '70dvh',
        maxHeight: '520px',
        minHeight: isKeyboardVisible ? '360px' : '420px',
      }
    : rect
      ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h }
      : undefined;

  const resizeHandles: { dir: ResizeDir; className: string }[] = [
    { dir: 'n', className: 'top-0 left-3 right-3 h-1.5 -translate-y-1/2 cursor-ns-resize' },
    { dir: 's', className: 'bottom-0 left-3 right-3 h-1.5 translate-y-1/2 cursor-ns-resize' },
    { dir: 'w', className: 'left-0 top-3 bottom-3 w-1.5 -translate-x-1/2 cursor-ew-resize' },
    { dir: 'e', className: 'right-0 top-3 bottom-3 w-1.5 translate-x-1/2 cursor-ew-resize' },
    { dir: 'nw', className: 'top-0 left-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize' },
    { dir: 'ne', className: 'top-0 right-0 h-3 w-3 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize' },
    { dir: 'sw', className: 'bottom-0 left-0 h-3 w-3 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize' },
    { dir: 'se', className: 'bottom-0 right-0 h-3 w-3 translate-x-1/2 translate-y-1/2 cursor-nwse-resize' },
  ];

  if (!mounted) return null;

  const chatUI = (
    <>
      {/* Floating toggle button */}
      <style>{`
        @keyframes float-pulse {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgb(var(--accent) / 0.5), 0 25px 60px rgba(0,0,0,0.25); }
          50% { box-shadow: 0 0 30px rgb(var(--accent) / 0.8), 0 25px 60px rgba(0,0,0,0.35); }
        }
        .bot-button-glow { animation: glow 2s ease-in-out infinite; }
        .bot-button-float { animation: float-pulse 3s ease-in-out infinite; }
      `}</style>
      <div className="pointer-events-none fixed inset-x-0 bottom-28 md:bottom-28 z-[10002] px-4 md:px-6">
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setIsOpen(o => !o)}
            aria-label="Toggle KathiravanBot"
            className={[
              'pointer-events-auto bot-button-float group relative flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-xl',
              'transition-all active:scale-95',
              isLight
                ? 'border-accent-300/50 bg-gradient-to-br from-accent-600 to-accent2-600 text-white shadow-[0_25px_60px_rgb(var(--accent)_/_0.25)] hover:border-accent-400 hover:shadow-[0_25px_70px_rgb(var(--accent2)_/_0.35)]'
                : 'border-accent-400/40 bg-gradient-to-br from-accent-600 to-accent2-600 text-white shadow-[0_25px_60px_rgb(var(--accent)_/_0.4)] hover:border-accent2-400/60 hover:shadow-[0_25px_70px_rgb(var(--accent2)_/_0.5)]',
            ].join(' ')}
            style={{ animation: !isOpen ? 'glow 2s ease-in-out infinite' : 'none' }}
          >
            {/* Pulsing background ring */}
            {!isOpen && (
              <div className="absolute inset-0 rounded-full border border-accent2-400/40 animate-pulse" />
            )}
            {isOpen
              ? <X size={20} className="transition-transform duration-200 group-hover:rotate-90" />
              : <MessageCircle size={20} className="transition-transform duration-200 group-hover:scale-110" />}
          </button>
        </div>
      </div>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={chatWindowClass}
            style={chatWindowStyle}
          >
            {/* Resize handles (desktop only) */}
            {rect && resizeHandles.map(({ dir, className }) => (
              <div
                key={dir}
                aria-hidden="true"
                onPointerDown={floating.startResize(dir)}
                className={`absolute z-20 touch-none ${className}`}
              />
            ))}
            {rect && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-1 right-1 z-10 h-2.5 w-2.5 border-b-2 border-r-2 ${
                  isLight ? 'border-gray-300' : 'border-white/20'
                }`}
              />
            )}

            {/* Header: drag to move, double-click to reset size and position */}
            <div
              onPointerDown={rect ? floating.startMove : undefined}
              onDoubleClick={rect ? floating.reset : undefined}
              title={rect ? 'Drag to move · double-click to reset' : undefined}
              className={[
                'relative flex items-center gap-3 border-b px-4 py-2.5',
                rect ? 'cursor-move touch-none select-none' : '',
                isLight ? 'border-gray-200 bg-gray-50' : 'border-white/10 bg-gray-950',
              ].join(' ')}
            >
              <div className="relative h-7 w-7 shrink-0">
                <Image
                  src={AVATAR_SRC}
                  alt="Kathiravan V"
                  width={28}
                  height={28}
                  className={[
                    'h-7 w-7 rounded-full border object-cover',
                    isLight ? 'border-gray-200' : 'border-white/10',
                  ].join(' ')}
                />
                <span className={[
                  'absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5 items-center justify-center rounded-full border',
                  isLight ? 'border-gray-50 bg-gray-50' : 'border-gray-950 bg-gray-950',
                ].join(' ')}>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </span>
              </div>

              <div className="flex-1 min-w-0 flex items-center gap-2">
                <p className={`text-[13px] font-bold truncate ${isLight ? 'text-gray-900' : 'text-white'}`}>
                  KathiravanBot
                </p>
                <span className={[
                  'flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-bold border shrink-0',
                  isLight
                    ? 'bg-accent-100 text-accent-600 border-accent-200'
                    : 'bg-accent-500/10 text-accent-400 border-accent-500/20',
                ].join(' ')}>
                  <Sparkles size={7} /> AI
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset chat"
                  title="Reset Chat"
                  className={[
                    'shrink-0 p-2 transition-all',
                    isLight
                      ? 'text-gray-400 hover:bg-gray-200 hover:text-gray-700'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white',
                  ].join(' ')}
                >
                  <RefreshCw size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  className={[
                    'shrink-0 p-2 transition-all',
                    isLight
                      ? 'text-gray-400 hover:bg-red-100 hover:text-red-500'
                      : 'text-gray-400 hover:bg-red-500/10 hover:text-red-400',
                  ].join(' ')}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={messagesContainerRef}
              className={[
                'flex-1 overflow-y-auto space-y-6 px-5 py-6 relative scroll-smooth',
                'scrollbar-thin scrollbar-track-transparent',
                isLight
                  ? 'bg-white scrollbar-thumb-gray-200'
                  : 'bg-gray-950 scrollbar-thumb-white/10',
              ].join(' ')}
            >
              <div className={[
                'absolute inset-0 bg-[size:40px_40px] pointer-events-none opacity-40',
                isLight
                  ? 'bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)]'
                  : 'bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]',
              ].join(' ')} />

              {displayMessages.map((message, index) => (
                <motion.div
                  key={message.id || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`relative flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={[
                    'max-w-[85%] min-w-0 px-5 py-4 shadow-sm text-[14.5px] leading-relaxed',
                    message.role === 'user'
                      ? isLight
                        ? 'bg-accent-600 text-white font-medium'
                        : 'bg-accent-600 border border-accent-400/30 text-white font-medium'
                      : isLight
                        ? 'bg-gray-100 border border-gray-200 text-gray-800'
                        : 'bg-gray-900 border border-white/10 text-gray-200',
                  ].join(' ')}>
                    <div className={[
                      'prose prose-sm max-w-none prose-p:my-1.5 prose-pre:my-3 prose-pre:border',
                      isLight
                        ? 'prose-gray prose-strong:text-gray-900 prose-headings:text-gray-900 prose-pre:bg-gray-200 prose-pre:border-gray-300'
                        : 'prose-invert prose-strong:text-white prose-headings:text-white prose-ul:text-gray-300 prose-pre:bg-gray-950 prose-pre:border-white/10',
                    ].join(' ')}>
                      {message.parts?.map((part, i) => {
                        if (part.type === 'text' && part.text) {
                          return (
                            <ReactMarkdown
                              key={`${part.type}-${i}`}
                              remarkPlugins={[remarkGfm]}
                              components={{
                                // Wide tables scroll sideways inside the bubble instead of overflowing it.
                                table: ({ node: _node, ...props }) => (
                                  <div className="my-2 max-w-full overflow-x-auto">
                                    <table {...props} className="my-0 w-max min-w-full border-collapse text-[12.5px]" />
                                  </div>
                                ),
                                th: ({ node: _node, ...props }) => (
                                  <th {...props} className={`whitespace-nowrap border-b px-2 py-1.5 text-left font-semibold ${isLight ? 'border-gray-300' : 'border-white/15'}`} />
                                ),
                                td: ({ node: _node, ...props }) => (
                                  <td {...props} className={`max-w-[16rem] border-b px-2 py-1.5 align-top ${isLight ? 'border-gray-200' : 'border-white/10'}`} />
                                ),
                                a: ({ node: _node, ...props }) => (
                                  <a
                                    {...props}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`underline transition-all ${
                                      isLight
                                        ? 'text-accent-600 decoration-accent-600/30 hover:decoration-accent-600'
                                        : 'text-accent-400 decoration-accent-400/30 hover:decoration-accent-400'
                                    }`}
                                  />
                                ),
                              }}
                            >
                              {part.text}
                            </ReactMarkdown>
                          );
                        }
                        if (part.type === 'tool-result' && 'output' in part && part.output) {
                          const result = part.output as { success?: boolean; message?: string };
                          if (result?.message) {
                            return (
                              <div key={`${part.type}-${i}`} className={`italic text-xs mt-2 border-t pt-2 ${
                                isLight ? 'text-gray-500 border-gray-200' : 'text-gray-500 border-white/5'
                              }`}>
                                {result.message}
                              </div>
                            );
                          }
                        }
                        return null;
                      })}
                    </div>
                  </div>
                </motion.div>
              ))}

              {isLoading && displayMessages[displayMessages.length - 1]?.role !== 'assistant' && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className={`border px-4 py-3 ${
                    isLight ? 'bg-gray-100 border-gray-200' : 'bg-gray-900 border-white/10'
                  }`}>
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-1.5 animate-bounce bg-accent-500 [animation-delay:-0.3s]" />
                      <div className="h-1.5 w-1.5 animate-bounce bg-accent-500 [animation-delay:-0.15s]" />
                      <div className="h-1.5 w-1.5 animate-bounce bg-accent-500" />
                    </div>
                  </div>
                </motion.div>
              )}

              {error && !isLoading && (
                <div
                  role="alert"
                  className={`border px-4 py-3 text-xs ${
                    isLight ? 'bg-red-50 border-red-200 text-red-700' : 'bg-red-500/10 border-red-500/30 text-red-300'
                  }`}
                >
                  {error.message && !error.message.trim().startsWith('{')
                    ? error.message
                    : "Sorry, I couldn't reply just now. Please try again in a moment."}
                </div>
              )}

              {displayMessages.length === 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="pt-2"
                >
                  <div className="relative mb-4">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                      <div className={`w-full border-t ${isLight ? 'border-gray-200' : 'border-white/5'}`} />
                    </div>
                    <div className="relative flex justify-center">
                      <span className={`px-3 text-[10px] font-medium uppercase tracking-wider ${
                        isLight ? 'bg-white text-gray-500' : 'bg-gray-950 text-gray-500'
                      }`}>
                        I can help you with
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {QUICK_QUESTIONS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => sendMessage({ text: item.text })}
                        className={[
                          'group flex items-center gap-3 w-full border p-3 text-left transition-all',
                          isLight
                            ? 'border-gray-200 bg-gray-50 hover:border-accent-300 hover:bg-accent-50'
                            : 'border-white/5 bg-gray-900 hover:border-accent-500/20 hover:bg-gray-800',
                        ].join(' ')}
                      >
                        <div className={[
                          'flex h-8 w-8 shrink-0 items-center justify-center transition-colors',
                          isLight
                            ? 'bg-gray-200 text-gray-500 group-hover:bg-accent-100 group-hover:text-accent-600'
                            : 'bg-white/5 text-gray-400 group-hover:bg-accent-500/10 group-hover:text-accent-400',
                        ].join(' ')}>
                          <item.icon size={14} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[10px] font-medium mb-0.5 ${isLight ? 'text-gray-500' : 'text-gray-500'}`}>
                            {item.label}
                          </p>
                          <p className={`text-[12px] truncate ${
                            isLight ? 'text-gray-700 group-hover:text-gray-900' : 'text-gray-200 group-hover:text-white'
                          }`}>
                            {item.text}
                          </p>
                        </div>
                        <ChevronRight size={14} className={[
                          'opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0',
                          isLight ? 'text-gray-400 group-hover:text-accent-600' : 'text-gray-600 group-hover:text-accent-400',
                        ].join(' ')} />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className={[
              'border-t px-5',
              isMobileViewport ? (isKeyboardVisible ? 'py-2.5' : 'py-3.5') : 'py-4',
              isLight ? 'border-gray-200 bg-gray-50' : 'border-white/10 bg-gray-950',
            ].join(' ')}>
              <form
                onSubmit={handleSubmit}
                className={[
                  'flex items-center gap-2 border px-2 py-2 transition-all',
                  isLight
                    ? 'border-gray-200 bg-white focus-within:border-accent-400 focus-within:shadow-[0_0_20px_-5px_rgb(var(--accent)_/_0.15)]'
                    : 'border-white/10 bg-gray-900 focus-within:border-accent-500/30 focus-within:bg-gray-800 focus-within:shadow-[0_0_20px_-5px_rgb(var(--accent)_/_0.2)]',
                ].join(' ')}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onFocus={() => isMobileViewport && setIsKeyboardVisible(true)}
                  onBlur={() => setIsKeyboardVisible(false)}
                  placeholder="Ask anything..."
                  disabled={isLoading}
                  maxLength={1000}
                  className={[
                    'flex-1 bg-transparent px-3 outline-none min-w-0',
                    isMobileViewport ? 'text-base' : 'text-[13px]',
                    isLight ? 'text-gray-900 placeholder:text-gray-400' : 'text-white placeholder:text-gray-500',
                  ].join(' ')}
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message"
                  className={[
                    'flex h-9 w-9 shrink-0 items-center justify-center shadow-lg transition-all',
                    'hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100',
                    isLight ? 'bg-accent-600 text-white' : 'bg-accent-600 text-white',
                  ].join(' ')}
                >
                  <Send size={16} />
                </button>
              </form>
              <div className="mt-2 text-center">
                <span className={`text-[9px] font-medium tracking-wide ${
                  isLight ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  POWERED BY AI · GROQ
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  return createPortal(chatUI, document.body);
}
