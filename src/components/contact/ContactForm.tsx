"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { FaStar, FaGithub, FaLinkedin } from "react-icons/fa6";
import { cn } from "@/lib/utils";

// ─── CAL.COM TYPE DEFINITIONS ───────────────────────────────────────────────
// Cal.com embed is loaded via iframe, no API initialization needed

// ─── CONFIG ─────────────────────────────────────────────────────────────────
const CONFIG = {
  WEB3FORMS_ACCESS_KEY: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "YOUR_WEB3FORMS_ACCESS_KEY",
  CAL_API_KEY: process.env.NEXT_PUBLIC_CAL_API_KEY || "YOUR_CAL_API_KEY",
  RECIPIENT_NAME: "Kathiravan V",
  SOCIAL_LINKS: {
    email: "kathiravanvittopa717@gmail.com",
    github: "https://github.com/KathiravanBCS",
    linkedin: "https://www.linkedin.com/in/kathiravan-vittobha-182569317/",
    twitter: "https://twitter.com",
  },
  LOCATION: "Chennai, Tamil Nadu, India",
  AVAILABILITY: "Open to opportunities",
};

// ─── TYPES ──────────────────────────────────────────────────────────────────
type CommandType = {
  command: string;
  output: string | React.ReactNode;
  isError?: boolean;
  id?: string;
  prompt?: string;
};

type FormState = {
  name: string;
  email: string;
  message: string;
};

type FormStatus = "idle" | "submitting" | "success" | "error";
type InputMode = "" | "name" | "email" | "message";

const TYPING_DELAY = 30;

// ─── ICONS ──────────────────────────────────────────────────────────────────
const IconMail = ({ className }: { className?: string }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <title>Mail</title>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
);

const IconTerminal = ({ className }: { className?: string }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <title>Terminal</title>
    <polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>
  </svg>
);

const IconMessageSquare = ({ className }: { className?: string }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <title>Message</title>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);


const IconCalendar = ({ className }: { className?: string }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <title>Calendar</title>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const IconRotate = ({ className }: { className?: string }) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <title>Rotate</title>
    <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2-8.83"/>
  </svg>
);

const IconArrowUpRight = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

const IconArrowRight = ({ className }: { className?: string }) => (
  <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <title>Arrow Right</title>
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
interface ContactPageProps {
  titleAs?: "h1" | "h2";
}

const WIZARD_STEPS: Array<{ key: keyof FormState; label: string }> = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "message", label: "Message" },
];

const SHELL_PROMPT = "kathiravan@portfolio:~$";

const QUICK_COMMANDS = ["name", "email", "message", "send", "status", "help", "clear"];

const styles = {
  card: cn(
    "gradient-border mx-auto w-full max-w-2xl rounded-3xl p-5 sm:p-7 lg:max-w-5xl lg:px-9 lg:py-7",
    "shadow-sm dark:shadow-[0_8px_30px_-12px_rgb(var(--p-indigo)/0.45)]",
  ),
  eyebrow: cn("font-mono text-xs font-semibold uppercase tracking-[0.2em]", "text-accent-600 dark:text-accent-400"),
  title: cn("mt-2 font-mono text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl", "text-gray-900 dark:text-white"),
  lead: cn("mt-2 font-mono text-sm leading-relaxed lg:text-base", "text-gray-700 dark:text-gray-400"),
  label: cn("mb-1 block font-mono text-xs font-semibold lg:mb-1.5 lg:text-sm", "text-gray-800 dark:text-gray-200"),
  input: cn(
    "w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm transition focus:outline-none lg:px-4 lg:py-3 lg:text-base",
    "border-accent-200 bg-white/80 text-gray-900 placeholder-gray-500 focus:border-accent-500",
    "dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-gray-400",
  ),
  submit: cn(
    "inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-2.5 font-mono text-sm font-semibold lg:min-h-12 lg:px-6 lg:text-base",
    "bg-teal-gradient shadow-lg shadow-accent-600/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  ),
  terminalLink: cn("inline-flex items-center gap-1.5 font-mono text-sm font-semibold lg:text-base", "text-accent-600 hover:underline dark:text-accent-400"),
  promptTile: cn(
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border lg:h-14 lg:w-14",
    "border-accent-200 bg-accent-50 text-accent-600 dark:border-white/10 dark:bg-white/5 dark:text-accent-300",
  ),
  switchButton: cn(
    "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition lg:min-h-11 lg:px-4 lg:text-sm",
    "border-accent-300 bg-white/70 text-gray-900 hover:border-accent-500 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-accent-400",
  ),
  terminalWindow: cn(
    "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border",
    "border-accent-200 bg-white/80 dark:border-white/10 dark:bg-[#0B0C1D]/80",
  ),
  terminalBar: cn(
    "flex items-center justify-between gap-3 border-b px-3 py-2 font-mono text-[11px] lg:px-4 lg:py-2.5 lg:text-xs",
    "border-accent-200/80 bg-accent-50/70 text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-gray-400",
  ),
  terminalOutput: cn(
    "h-56 cursor-text overflow-y-auto px-3 py-2.5 font-mono text-xs leading-relaxed md:h-auto md:min-h-0 md:flex-1 lg:px-4 lg:py-3 lg:text-sm",
    "text-gray-700 dark:text-gray-300",
  ),
  terminalHints: cn(
    "border-t px-3 py-1.5 font-mono text-[10px] leading-snug lg:px-4 lg:py-2 lg:text-xs",
    "border-accent-200/80 text-gray-500 dark:border-white/10 dark:text-gray-400",
  ),
  prompt: cn("mr-2 shrink-0 font-semibold text-green-700 dark:text-green-400"),
  assistant: cn(
    "flex min-h-0 flex-col gap-2.5 overflow-hidden rounded-xl border p-3 lg:gap-4 lg:p-4",
    "border-accent-200 bg-accent-50/50 dark:border-white/10 dark:bg-white/[0.03]",
  ),
  assistantLabel: cn("font-mono text-[10px] font-semibold uppercase tracking-widest lg:text-xs", "text-gray-600 dark:text-gray-400"),
  commandChip: cn(
    "rounded-md border px-1.5 py-0.5 font-mono text-[11px] transition disabled:cursor-not-allowed disabled:opacity-50 lg:px-2.5 lg:py-1 lg:text-sm",
    "border-accent-200 bg-white/70 text-gray-800 hover:border-accent-400 dark:border-white/15 dark:bg-white/5 dark:text-gray-200 dark:hover:border-accent-400",
  ),
  commandChipNext: cn("border-accent-500 text-accent-700 dark:border-accent-400 dark:text-accent-300"),
  notice: cn("rounded-xl border p-3 text-center font-mono text-sm font-medium"),
  quick: cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl font-mono text-sm font-semibold transition lg:min-h-12 lg:text-base",
    "bg-accent-100/70 text-gray-900 hover:bg-accent-200/70 dark:bg-white/5 dark:text-white dark:hover:bg-white/10",
  ),
};

export default function ContactPage({ titleAs = "h2" }: ContactPageProps) {
  const TitleTag = titleAs;
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Standard form state
  const [form, setForm] = useState<FormState>({ name: "", email: "", message: "" });
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Terminal state
  const getInitialCommandHistory = useCallback((): CommandType[] => [{
    command: "",
    output: (
      <p>
        Start with <span className="text-green-700 dark:text-green-400">name</span>, or type{" "}
        <span className="text-green-700 dark:text-green-400">help</span> to see every command.
      </p>
    ),
  }], []);

  const [commandHistory, setCommandHistory] = useState<CommandType[]>(getInitialCommandHistory());
  const [command, setCommand] = useState("");
  const [inputMode, setInputMode] = useState<InputMode>("");
  const [inputPrompt, setInputPrompt] = useState("");
  const [terminalFormState, setTerminalFormState] = useState<FormState>({ name: "", email: "", message: "" });
  const [terminalStatus, setTerminalStatus] = useState<FormStatus>("idle");
  const [currentStep, setCurrentStep] = useState(1);
  const [typingText, setTypingText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [time, setTime] = useState({ date: "", time: "" });
  const [isTerminalMode, setIsTerminalMode] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const calendarRef = useRef<HTMLIFrameElement>(null);

  // Update time every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime({ date: now.toLocaleDateString(), time: now.toLocaleTimeString() });
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to bottom + focus input only when user has interacted with terminal
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
    if (hasUserInteracted && isTerminalMode && !isTyping) {
      inputRef.current?.focus();
    }
  }, [hasUserInteracted, isTerminalMode, isTyping, commandHistory]);

  const focusInput = () => inputRef.current?.focus();

  const handleTerminalInteraction = () => {
    setHasUserInteracted(true);
  };

  const simulateTyping = (text: string, callback?: () => void) => {
    setIsTyping(true);
    setTypingText("");
    let i = 0;
    const interval = setInterval(() => {
      setTypingText(text.substring(0, i + 1));
      i++;
      if (i === text.length) {
        clearInterval(interval);
        setIsTyping(false);
        callback?.();
      }
    }, TYPING_DELAY);
    return () => clearInterval(interval);
  };

  const sendEmail = async (data: FormState) => {
    try {
      if (!data.email || !data.message) return { success: false, error: "Missing required fields" };
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) return { success: false, error: "Invalid email format" };

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: CONFIG.WEB3FORMS_ACCESS_KEY,
          name: data.name?.trim() || "",
          email: data.email.trim(),
          message: data.message.trim(),
        }),
      });

      const result = await response.json();
      return result.success ? { success: true } : { success: false, error: result.error || "Failed to send" };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : "Network error" };
    }
  };

  // Standard form handlers
  const handleStandardSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setFormStatus("error");
      setErrorMsg("Please fill in all fields");
      return;
    }
    
    setFormStatus("submitting");
    setErrorMsg("");
    const result = await sendEmail(form);
    
    if (result.success) {
      setFormStatus("success");
      setForm({ name: "", email: "", message: "" });
      setTimeout(() => setFormStatus("idle"), 5000);
    } else {
      setFormStatus("error");
      setErrorMsg(result.error || "Failed to send message");
    }
  };

  // Terminal handlers
  const handleInputSubmit = () => {
    if (!command.trim()) return;

    const newCommand: CommandType = { command: command, output: "", prompt: inputPrompt };

    if (inputMode === "name") {
      if (command.trim().length < 2) {
        newCommand.output = "Please enter a valid name (at least 2 characters).";
        newCommand.isError = true;
      } else {
        setTerminalFormState(prev => ({ ...prev, name: command.trim() }));
        newCommand.output = `Name set to "${command.trim()}".`;
        setInputMode("");
        setCurrentStep(Math.max(currentStep, 2));
      }
    } else if (inputMode === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(command.trim())) {
        newCommand.output = "Please enter a valid email address.";
        newCommand.isError = true;
      } else {
        setTerminalFormState(prev => ({ ...prev, email: command.trim() }));
        newCommand.output = `Email set to "${command.trim()}".`;
        setInputMode("");
        setCurrentStep(Math.max(currentStep, 3));
      }
    } else if (inputMode === "message") {
      if (command.trim().length < 5) {
        newCommand.output = "Please enter a longer message (at least 5 characters).";
        newCommand.isError = true;
      } else {
        setTerminalFormState(prev => ({ ...prev, message: command.trim() }));
        newCommand.output = `Message set to "${command.trim()}".`;
        setInputMode("");
        setCurrentStep(Math.max(currentStep, 4));
      }
    }

    setCommandHistory(prev => [...prev, newCommand]);
    setCommand("");
  };

  const executeCommand = (cmdText: string) => {
    handleTerminalInteraction();
    simulateTyping(cmdText, () => {
      setCommand(cmdText);
      handleCommand(cmdText);
    });
  };

  const handleCommand = (cmdOverride?: string) => {
    if (inputMode || isTyping) return;

    const cmdText = cmdOverride || command;
    if (!cmdText.trim()) return;

    const newCommand: CommandType = { command: cmdText, output: "", prompt: SHELL_PROMPT };
    const lowerCommand = cmdText.toLowerCase().trim();

    if (lowerCommand === "clear") {
      setCommandHistory([]);
      setCommand("");
      return;
    }
    
    if (lowerCommand === "name") {
      newCommand.output = "Enter your name:";
      setInputMode("name");
      setInputPrompt("Name:");
    } else if (lowerCommand === "email") {
      newCommand.output = "Enter your email address:";
      setInputMode("email");
      setInputPrompt("Email:");
    } else if (lowerCommand === "message") {
      newCommand.output = "Enter your message:";
      setInputMode("message");
      setInputPrompt("Message:");
    } else if (lowerCommand === "send") {
      if (!terminalFormState.name || !terminalFormState.email || !terminalFormState.message) {
        newCommand.output = `Missing required fields. Current status:\nName: ${terminalFormState.name ? "✓" : "✗"}\nEmail: ${terminalFormState.email ? "✓" : "✗"}\nMessage: ${terminalFormState.message ? "✓" : "✗"}\n\nPlease fill in all fields before sending.`;
        newCommand.isError = true;
      } else {
        setTerminalStatus("submitting");
        newCommand.output = "Sending your message...";

        sendEmail(terminalFormState).then((result) => {
          if (result.success) {
            setCommandHistory(prev => [...prev, {
              command: "",
              output: <div className="space-y-2"><p className="text-green-400">✓ Message sent successfully!</p><p>{CONFIG.RECIPIENT_NAME} will get back to you soon at {terminalFormState.email}.</p></div>,
            }]);
            setTerminalStatus("success");
            setTerminalFormState({ name: "", email: "", message: "" });
            setCurrentStep(1);
          } else {
            setCommandHistory(prev => [...prev, {
              command: "",
              output: <div className="space-y-2"><p className="text-red-400">✗ Error sending message:</p><p className="text-sm text-red-300">{result.error}</p></div>,
              isError: true
            }]);
            setTerminalStatus("error");
          }
        });
      }
    } else if (lowerCommand === "status") {
      newCommand.output = (
        <div className="space-y-1"><p>Current status:</p>
          <p className="ml-2">Name: {terminalFormState.name ? <span className="text-green-400">{terminalFormState.name} ✓</span> : <span className="text-gray-500">Not set ✗</span>}</p>
          <p className="ml-2">Email: {terminalFormState.email ? <span className="text-green-400">{terminalFormState.email} ✓</span> : <span className="text-gray-500">Not set ✗</span>}</p>
          <p className="ml-2">Message: {terminalFormState.message ? <span className="text-green-400">Set ✓</span> : <span className="text-gray-500">Not set ✗</span>}</p>
        </div>
      );
    } else if (lowerCommand === "help") {
      newCommand.output = (
        <div className="space-y-2 text-gray-300"><p>Available commands:</p>
          <p className="ml-4"><span className="text-green-400">name</span> - Set your name</p>
          <p className="ml-4"><span className="text-green-400">email</span> - Set your email</p>
          <p className="ml-4"><span className="text-green-400">message</span> - Write your message</p>
          <p className="ml-4"><span className="text-green-400">send</span> - Send your message</p>
          <p className="ml-4"><span className="text-green-400">status</span> - Check current input status</p>
          <p className="ml-4"><span className="text-green-400">clear</span> - Clear the terminal</p>
        </div>
      );
    } else {
      newCommand.output = `Command not found: ${cmdText}. Type "help" to see available commands.`;
      newCommand.isError = true;
    }

    setCommandHistory(prev => [...prev, newCommand]);
    setCommand("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    handleTerminalInteraction();
    if (e.key === "Enter") {
      if (inputMode) handleInputSubmit();
      else handleCommand();
    } else if (e.key === "Tab") {
      e.preventDefault();
      const suggestions = ["name", "email", "message", "send", "status", "clear", "help"];
      const match = suggestions.find(cmd => cmd.startsWith(command.toLowerCase()));
      if (match) setCommand(match);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const lastCommand = commandHistory.filter(entry => entry.command && entry.prompt === SHELL_PROMPT).map(entry => entry.command).pop();
      if (lastCommand && !inputMode) setCommand(lastCommand);
    }
  };

  const getPrompt = () => {
    if (inputMode) return inputPrompt;
    if (terminalStatus === "submitting") return "sending...";
    return SHELL_PROMPT;
  };

  const getNextSuggestedCommand = () => {
    if (!terminalFormState.name) return "name";
    if (!terminalFormState.email) return "email";
    if (!terminalFormState.message) return "message";
    return "send";
  };

  const fieldsDone = WIZARD_STEPS.filter((step) => terminalFormState[step.key]).length;
  const nextStep = WIZARD_STEPS.find((step) => !terminalFormState[step.key]);
  const progressPercent = Math.round((fieldsDone / WIZARD_STEPS.length) * 100);
  const progressLabel = nextStep
    ? `Step ${WIZARD_STEPS.indexOf(nextStep) + 1} of ${WIZARD_STEPS.length}: ${nextStep.label}`
    : "All fields set · ready to send";
  const nextCommand = getNextSuggestedCommand();
  const nextActionLabel = inputMode ? `Submit ${inputMode}` : nextStep ? `Next: Enter ${nextStep.key}` : "Next: Send message";
  const assistantBusy = isTyping || !!inputMode || terminalStatus === "submitting";

  const switchMode = (terminal: boolean) => {
    setIsTerminalMode(terminal);
    setHasUserInteracted(false);
  };

  return (
    <div className="relative px-1 md:px-4">
      {!isTerminalMode && (
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 right-1/4 w-1/2 h-1/2 bg-gradient-to-br from-accent-500/10 to-transparent blur-3xl" />
        </div>
      )}

      <motion.div
        key={isTerminalMode ? "terminal" : "form"}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={cn(styles.card, "flex flex-col", isTerminalMode ? "md:h-[clamp(33.75rem,calc(100svh-10rem),46rem)]" : "md:min-h-[clamp(33.75rem,calc(100svh-10rem),46rem)]")}
      >
        {isTerminalMode ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className={styles.promptTile} aria-hidden="true">
                  <IconTerminal className="h-5 w-5" />
                </span>
                <div>
                  <p className={styles.eyebrow}>Get in touch</p>
                  <TitleTag className={cn(styles.title, "mt-0.5 text-xl sm:text-2xl lg:text-4xl")}>Interactive terminal</TitleTag>
                </div>
              </div>
              <button type="button" onClick={() => switchMode(false)} className={styles.switchButton}>
                <IconMessageSquare className="h-4 w-4 shrink-0" />
                <span className="sm:hidden">Form</span>
                <span className="hidden sm:inline">Normal form</span>
              </button>
            </div>

            <div className="mt-4 grid gap-3 md:min-h-0 md:flex-1 md:grid-cols-[minmax(0,1fr)_12.5rem] lg:mt-6 lg:gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
              <div className={styles.terminalWindow}>
                <div className={styles.terminalBar}>
                  <div className="flex gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                  </div>
                  <span className="hidden min-w-0 flex-1 truncate text-center sm:block">kathiravan@portfolio: ~/contact.sh</span>
                  <span className="flex items-center gap-2 tabular-nums">
                    {time.time}
                    <span className="inline-flex items-center gap-1 text-green-700 dark:text-green-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      online
                    </span>
                  </span>
                </div>

                <div
                  ref={terminalRef}
                  className={styles.terminalOutput}
                  style={{ scrollbarWidth: "thin", scrollbarColor: "rgb(var(--accent) / 0.5) transparent" }}
                  onClick={() => {
                    handleTerminalInteraction();
                    focusInput();
                  }}
                  onKeyDown={(e) => {
                    handleTerminalInteraction();
                    if (e.key === "Enter" || e.key === " ") focusInput();
                  }}
                >
                  <div className="mb-2 rounded border border-dashed border-accent-300 px-2.5 py-1.5 dark:border-white/20">
                    <p className="font-semibold text-gray-900 dark:text-white">{CONFIG.RECIPIENT_NAME.toUpperCase()}. {"//"} INTERACTIVE TERMINAL CONTACT v1.0.0</p>
                    <p>Type commands directly or use the buttons.</p>
                  </div>

                  <ul className="mb-2 space-y-0.5" aria-label="Message steps">
                    {WIZARD_STEPS.map((step, index) => {
                      const value = terminalFormState[step.key];
                      const isCurrent = !value && (inputMode ? inputMode === step.key : nextStep?.key === step.key);
                      return (
                        <li key={step.key} className={cn("flex gap-2", value ? "text-green-700 dark:text-green-400" : isCurrent ? "text-accent-600 dark:text-accent-300" : "text-gray-500")}>
                          <span className="w-3 shrink-0" aria-hidden="true">{value ? "✓" : isCurrent ? "→" : ""}</span>
                          <span className="w-36 shrink-0">[Step {index + 1}/{WIZARD_STEPS.length}] {step.label.toUpperCase()}</span>
                          <span className="min-w-0 truncate">: {value ? (step.key === "message" ? "written" : value) : isCurrent ? "waiting…" : "[pending]"}</span>
                        </li>
                      );
                    })}
                    <li className={cn("flex gap-2", nextStep ? "text-gray-500" : "text-accent-600 dark:text-accent-300")}>
                      <span className="w-3 shrink-0" aria-hidden="true">{nextStep ? "" : "→"}</span>
                      <span className="w-36 shrink-0">[Action] SEND</span>
                      <span>: dispatch message</span>
                    </li>
                  </ul>

                  {commandHistory.map((entry, i) => (
                    <div key={entry.id || `cmd-${i}`} className="mb-2">
                      {entry.command && (
                        <div className="flex">
                          <span className={styles.prompt}>{entry.prompt ?? SHELL_PROMPT}</span>
                          <span className="text-gray-900 dark:text-white">{entry.command}</span>
                        </div>
                      )}
                      <div className={cn("ml-3 mt-0.5 whitespace-pre-line", entry.isError ? "text-red-600 dark:text-red-400" : "text-gray-700 dark:text-gray-300")}>{entry.output}</div>
                    </div>
                  ))}

                  {isTyping ? (
                    <div className="flex">
                      <span className={styles.prompt}>{getPrompt()}</span>
                      <span className="text-gray-900 dark:text-white">{typingText}<span className="animate-pulse">▌</span></span>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <span className={styles.prompt}>{getPrompt()}</span>
                      <input
                        ref={inputRef}
                        type="text"
                        value={command}
                        aria-label="Terminal command"
                        onChange={(e) => {
                          handleTerminalInteraction();
                          setCommand(e.target.value);
                        }}
                        onKeyDown={handleKeyDown}
                        className="min-w-0 flex-1 bg-transparent text-gray-900 outline-none placeholder-gray-400 dark:text-white dark:placeholder-gray-500"
                        placeholder={inputMode ? `type your ${inputMode}…` : "Type a command…"}
                        disabled={terminalStatus === "submitting"}
                      />
                    </div>
                  )}
                </div>

                <p className={styles.terminalHints}>[Enter] Submit · [Tab] Autocomplete · [↑] Last command · [clear] Reset · [help] Commands</p>
              </div>

              <aside className={styles.assistant} aria-label="CLI assistant">
                <p className="flex items-center gap-2 font-mono text-xs lg:text-sm font-bold uppercase tracking-widest text-gray-900 dark:text-white">
                  <IconTerminal className="h-4 w-4 text-accent-600 dark:text-accent-400" />
                  CLI assistant
                </p>

                <div className="rounded-xl border border-accent-200/80 bg-white/60 p-2.5 dark:border-white/10 dark:bg-white/5">
                  <p className={styles.assistantLabel}>Form progress</p>
                  <p className="mt-1 font-mono text-xs lg:text-sm text-gray-700 dark:text-gray-300">{progressLabel}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent-100 dark:bg-white/10"
                      role="progressbar"
                      aria-label="Form progress"
                      aria-valuemin={0}
                      aria-valuemax={WIZARD_STEPS.length}
                      aria-valuenow={fieldsDone}
                    >
                      <div className="h-full rounded-full bg-teal-gradient transition-[width] duration-300" style={{ width: `${progressPercent}%` }} />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-accent-600 dark:text-accent-300">{progressPercent}%</span>
                  </div>
                </div>

                <div>
                  <p className={styles.assistantLabel}>Quick commands</p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {QUICK_COMMANDS.map((cmd) => (
                      <button
                        key={cmd}
                        type="button"
                        onClick={() => executeCommand(cmd)}
                        disabled={assistantBusy}
                        className={cn(styles.commandChip, cmd === nextCommand && styles.commandChipNext)}
                      >
                        {cmd}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (inputMode) {
                      handleInputSubmit();
                      focusInput();
                    } else {
                      executeCommand(nextCommand);
                    }
                  }}
                  disabled={isTyping || terminalStatus === "submitting" || (!!inputMode && !command.trim())}
                  className={cn(styles.submit, "mt-auto min-h-10 w-full shrink-0 justify-center px-3 py-2 text-xs lg:min-h-12 lg:text-sm")}
                >
                  {nextActionLabel}
                  <span aria-hidden="true">↵</span>
                </button>
              </aside>
            </div>
          </>
        ) : (
          <>
            <p className={styles.eyebrow}>Get in touch</p>
            <TitleTag className={styles.title}>
              Let&apos;s build <span className="text-gradient">something.</span>
            </TitleTag>
            <p className={styles.lead}>Project, opportunity or just hello. I usually reply within a day.</p>

            <form onSubmit={handleStandardSubmit} className="mt-4 flex flex-1 flex-col gap-3 lg:mt-5">
              <div className="grid grid-cols-2 gap-3 lg:gap-4">
                <div>
                  <label htmlFor="name" className={styles.label}>Name</label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Your name"
                    className={styles.input}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className={styles.label}>Email</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="you@example.com"
                    className={styles.input}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col">
                <label htmlFor="message" className={styles.label}>Message</label>
                <textarea
                  id="message"
                  value={form.message}
                  onChange={(e) => setForm(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Tell me about your idea…"
                  rows={4}
                  className={cn(styles.input, "min-h-20 flex-1 resize-none")}
                  required
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button type="submit" disabled={formStatus === "submitting"} className={styles.submit}>
                  {formStatus === "submitting" ? "Sending…" : "Send message"}
                  <IconArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsTerminalMode(true);
                    setHasUserInteracted(false);
                  }}
                  className={styles.terminalLink}
                >
                  <IconTerminal className="h-4 w-4" />
                  Prefer a terminal?
                </button>
              </div>

              {formStatus === "success" && (
                <p role="status" className={cn(styles.notice, "border-green-200 bg-green-50 text-green-700 dark:border-green-500/50 dark:bg-green-500/10 dark:text-green-400")}>
                  ✓ Message sent! I&apos;ll get back to you soon.
                </p>
              )}
              {formStatus === "error" && (
                <p role="alert" className={cn(styles.notice, "border-red-200 bg-red-50 text-red-700 dark:border-red-500/50 dark:bg-red-500/10 dark:text-red-400")}>
                  ✗ {errorMsg}
                </p>
              )}
            </form>
          </>
        )}

        <div className="pt-5" />
        <div className="mt-auto grid grid-cols-3 gap-2 border-t border-accent-200/70 pt-4 dark:border-white/10">
          <a href={`mailto:${CONFIG.SOCIAL_LINKS.email}`} className={styles.quick}>
            <IconMail className="h-4 w-4" />
            Email
          </a>
          <a href={CONFIG.SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className={styles.quick}>
            <FaLinkedin className="h-4 w-4" aria-hidden="true" />
            LinkedIn
          </a>
          <a href={CONFIG.SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" className={styles.quick}>
            <FaGithub className="h-4 w-4" aria-hidden="true" />
            GitHub
          </a>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-xs lg:text-sm text-gray-600 dark:text-gray-400">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_0_3px_rgb(34_197_94/0.2)]" aria-hidden="true" />
            Based in Chennai · IST (UTC+5:30) · Open to remote
          </span>
          <button
            type="button"
            onClick={() => setShowCalendar(true)}
            className="inline-flex items-center gap-1.5 font-semibold text-accent-600 hover:underline dark:text-accent-400"
          >
            <IconCalendar className="h-3.5 w-3.5" />
            Book a 1:1 call
          </button>
        </div>
      </motion.div>

      {showCalendar && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCalendar(false)}
            className="fixed inset-0 bg-black/50 z-40"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <h3 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">Schedule Your Meeting</h3>
                <button
                  type="button"
                  onClick={() => setShowCalendar(false)}
                  className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
                  aria-label="Close modal"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <title>Close</title>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto max-h-[calc(90vh-70px)] bg-white dark:bg-gray-950">
                <iframe
                  ref={calendarRef}
                  src="https://cal.com/kathiravan-vittobha/30min"
                  width="100%"
                  height="750"
                  style={{ border: "none", colorScheme: "light dark" }}
                  title="Schedule meeting"
                />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
