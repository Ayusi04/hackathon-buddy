import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  X,
  User,
  Plus,
  History,
  Trash2,
  Square,
  RotateCcw,
  Paperclip,
  AlertTriangle,
  RefreshCw,
  FileCode2,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { MarkdownMessage } from './ai-buddy/MarkdownMessage';
import { BuddyMascot } from './ui/BuddyMascot';
import { useAuth } from '../context/AuthContext';
import {
  deleteUserConversationDoc,
  loadUserConversations,
  loadWorkspaceState,
  saveUserConversation,
  saveWorkspaceStatePatch,
} from '../services/userDataService';
import { authFetch } from '../utils/authFetch';

type MentorMode = 'mentor' | 'code' | 'project' | 'learn';
type ChatPhase = 'idle' | 'sending' | 'generating' | 'error';

interface AIBuddyDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  contextMessage?: string;
  contextSeq?: number;
}

interface AttachmentFile {
  name: string;
  content: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  attachmentName?: string;
  isError?: boolean;
  retryPayload?: {
    query: string;
    attachment?: AttachmentFile | null;
  };
}

interface Conversation {
  id: string;
  title: string;
  mode: MentorMode;
  messages: ChatMessage[];
  updatedAt: number;
}

const MODE_OPTIONS: Array<{ id: MentorMode; label: string; subtitle: string; prompts: string[] }> = [
  {
    id: 'mentor',
    label: 'Mentor',
    subtitle: 'Hackathon prep, judging strategy & MVP focus',
    prompts: [
      'What is a hackathon and how should beginners prepare?',
      'How do I deliver a 2-minute winning hackathon pitch?',
      'Suggest 5 innovative AI-based hackathon projects',
      'What makes a beginner MVP stand out to judges?',
    ],
  },
  {
    id: 'code',
    label: 'Code Help',
    subtitle: 'Debugging, HTML/CSS/JS, Python, C & C++',
    prompts: [
      'Help me build a website using HTML, CSS and JavaScript',
      'Explain how REST API integration works with an example',
      'Debug this C program: #include<stdio.h> int main(){ int a=5 printf("%d",a); }',
      'Give me a step-by-step guide to building an AI chatbot',
    ],
  },
  {
    id: 'project',
    label: 'Project Ideas',
    subtitle: 'Tech stacks, architecture & build timelines',
    prompts: [
      'Suggest a beginner-friendly tech stack for a campus app',
      'Design an MVP architecture for a smart study companion',
      'Break down a 36-hour hackathon build schedule',
      'How do I write an impressive hackathon README.md?',
    ],
  },
  {
    id: 'learn',
    label: 'Learn',
    subtitle: 'Simple, beginner-friendly explanations',
    prompts: [
      'Explain machine learning in simple everyday language',
      'Explain REST APIs, JSON, and HTTP status codes simply',
      'How do SQL and NoSQL databases differ?',
      'Explain React state vs props with a tiny example',
    ],
  },
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome-' + Date.now(),
    role: 'assistant',
    text: 'Hey Builder! I am **Buddy**, your friendly Hackathon Universe mentor. Ask me to explain tricky code, scope a 24-hour MVP idea, debug HTML/CSS/JS/Python/C/C++, or upload a file for instant review.',
  };
}

function createNewConversation(mode: MentorMode = 'mentor', title = 'New Hackathon Chat'): Conversation {
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    mode,
    messages: [createWelcomeMessage()],
    updatedAt: Date.now(),
  };
}

function recoverInterruptedMessages(conv: Conversation): Conversation {
  return {
    ...conv,
    messages: Array.isArray(conv.messages)
      ? conv.messages.map((m) =>
          m.role === 'assistant' && !m.text?.trim() && !m.isError
            ? {
                ...m,
                isError: true,
                text: 'Previous response was interrupted before completion. Please send your message again.',
              }
            : m
        )
      : [createWelcomeMessage()],
  };
}

function formatFriendlyError(err: unknown, status?: number, code?: string): string {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const upper = `${msg} ${code ?? ''}`.toUpperCase();

  if (status === 401 || status === 403 || upper.includes('API_KEY') || upper.includes('PERMISSION_DENIED')) {
    return 'AI connection failed. Please check the API configuration.';
  }
  if (status === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA') || upper.includes('RATE LIMIT')) {
    return 'AI request limit reached. Please try again later.';
  }
  if (status === 504 || upper.includes('TIMEOUT') || upper.includes('TOOK TOO LONG')) {
    return 'The AI response took too long. Please retry.';
  }
  if (upper.includes('FAILED TO FETCH') || upper.includes('NETWORKERROR') || upper.includes('ERR_CONNECTION')) {
    return 'Unable to connect to the AI service. Please try again.';
  }
  if (upper.includes('EMPTY_RESPONSE') || upper.includes('MALFORMED') || upper.includes('UNABLE TO PROCESS')) {
    return 'Unable to process the AI response. Please try again.';
  }
  return msg || 'Unable to connect to the AI service. Please try again.';
}

export function AIBuddyDrawer({
  isOpen,
  onClose,
  contextMessage,
  contextSeq = 0,
}: AIBuddyDrawerProps) {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';

  const [conversations, setConversations] = useState<Conversation[]>(() => [createNewConversation()]);
  const [activeConvId, setActiveConvId] = useState<string>(() => conversations[0]?.id || '');
  const [hydratedUid, setHydratedUid] = useState<string | null>(null);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConvId) || conversations[0],
    [conversations, activeConvId]
  );

  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<AttachmentFile | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [chatPhase, setChatPhase] = useState<ChatPhase>('idle');
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const loading = chatPhase === 'sending' || chatPhase === 'generating';

  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const userCancelledRef = useRef<boolean>(false);
  const lastHandledContextSeqRef = useRef<number>(0);
  const dirtyConvIdsRef = useRef<Set<string>>(new Set());
  const lastSavedActiveConvIdRef = useRef<string>('');

  // Load user-scoped conversations from Firestore when authenticated
  useEffect(() => {
    if (!uid) {
      const fresh = createNewConversation();
      dirtyConvIdsRef.current.clear();
      lastSavedActiveConvIdRef.current = '';
      setConversations([fresh]);
      setActiveConvId(fresh.id);
      setHydratedUid(null);
      return;
    }
    let cancelled = false;
    dirtyConvIdsRef.current.clear();
    Promise.all([
      loadUserConversations<Conversation>(uid).catch(() => []),
      loadWorkspaceState(uid).catch(() => null),
    ]).then(([loaded, ws]) => {
      if (cancelled) return;
      if (loaded.length > 0) {
        const cleaned = loaded.map(recoverInterruptedMessages);
        setConversations(cleaned);
        const preferredId = ws?.activeConversationId;
        const resolvedId =
          preferredId && cleaned.some((c) => c.id === preferredId)
            ? preferredId
            : cleaned[0].id;
        lastSavedActiveConvIdRef.current = preferredId || '';
        setActiveConvId(resolvedId);
      } else {
        const fresh = createNewConversation();
        lastSavedActiveConvIdRef.current = ws?.activeConversationId || '';
        setConversations([fresh]);
        setActiveConvId(fresh.id);
      }
      setHydratedUid(uid);
    });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  // Persist active conversation to Firestore only when locally modified
  useEffect(() => {
    if (!uid || hydratedUid !== uid || !activeConversation || streamingMsgId) return;
    if (activeConversation.messages.length <= 1) return;

    const isDirty = dirtyConvIdsRef.current.has(activeConversation.id);
    const activeChanged = lastSavedActiveConvIdRef.current !== activeConversation.id;
    if (!isDirty && !activeChanged) return;

    const timer = setTimeout(() => {
      if (dirtyConvIdsRef.current.has(activeConversation.id)) {
        dirtyConvIdsRef.current.delete(activeConversation.id);
        void saveUserConversation(uid, activeConversation).catch(() => {});
      }
      if (lastSavedActiveConvIdRef.current !== activeConversation.id) {
        lastSavedActiveConvIdRef.current = activeConversation.id;
        void saveWorkspaceStatePatch(uid, { activeConversationId: activeConversation.id }).catch(() => {});
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [uid, hydratedUid, activeConversation, streamingMsgId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation.messages, chatPhase, isOpen]);

  useEffect(() => {
    if (isOpen && contextMessage && contextSeq > 0 && contextSeq !== lastHandledContextSeqRef.current) {
      lastHandledContextSeqRef.current = contextSeq;
      const newConv = createNewConversation('mentor', contextMessage.slice(0, 42));
      dirtyConvIdsRef.current.add(newConv.id);
      setConversations((prev) => [newConv, ...prev]);
      setActiveConvId(newConv.id);
      setHistoryOpen(false);
      void sendMessageToConversation(newConv.id, newConv.mode, [], `Help me with: ${contextMessage}`, null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, contextMessage, contextSeq]);

  const updateConversation = (convId: string, updater: (c: Conversation) => Conversation) => {
    dirtyConvIdsRef.current.add(convId);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? updater({ ...c, updatedAt: Date.now() }) : c))
    );
  };

  const handleStopGeneration = () => {
    userCancelledRef.current = true;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setChatPhase('idle');
    setStreamingMsgId(null);
  };

  const handleStartNewConversation = () => {
    handleStopGeneration();
    const created = createNewConversation(activeConversation.mode);
    setConversations((prev) => [created, ...prev]);
    setActiveConvId(created.id);
    setHistoryOpen(false);
    setUploadError(null);
  };

  const handleDeleteConversation = (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (convId === activeConvId) handleStopGeneration();
    if (uid) {
      void deleteUserConversationDoc(uid, convId).catch(() => {});
    }
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== convId);
      if (remaining.length === 0) {
        const fresh = createNewConversation();
        setActiveConvId(fresh.id);
        return [fresh];
      }
      if (convId === activeConvId) {
        setActiveConvId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleClearCurrentConversation = () => {
    handleStopGeneration();
    updateConversation(activeConversation.id, (c) => ({
      ...c,
      title: 'New Hackathon Chat',
      messages: [createWelcomeMessage()],
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    if (!file) return;

    if (file.size > 100 * 1024) {
      setUploadError('File exceeds 100 KB size limit. Please upload a smaller source or text file.');
      e.target.value = '';
      return;
    }

    try {
      const content = await file.text();
      setAttachment({ name: file.name, content });
    } catch {
      setUploadError('Could not read selected file as text.');
    }
    e.target.value = '';
  };

  const fallbackNonStreamingChat = async (
    payload: Record<string, unknown>,
    signal: AbortSignal
  ): Promise<string> => {
    const res = await authFetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(formatFriendlyError(data?.error, res.status, data?.code));
    }
    if (!data?.reply || typeof data.reply !== 'string' || !data.reply.trim()) {
      throw new Error('Unable to process the AI response. Please try again.');
    }
    return data.reply;
  };

  const sendMessageToConversation = async (
    targetConvId: string,
    targetMode: MentorMode,
    priorMessages: ChatMessage[],
    rawQuery: string,
    attachedFile: AttachmentFile | null,
    replacingErrorMsgId?: string
  ) => {
    const query = rawQuery.trim();
    if (!query && !attachedFile) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    userCancelledRef.current = false;

    const effectiveQuery = query || `Please review and explain this uploaded file (${attachedFile?.name}).`;
    const aiMsgId = `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const cleanHistory = priorMessages
      .filter((m) => !m.isError && m.id !== replacingErrorMsgId && !m.id.startsWith('welcome-') && m.text.trim())
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        text: m.text,
      }));

    if (replacingErrorMsgId) {
      updateConversation(targetConvId, (c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.id === replacingErrorMsgId
            ? { id: aiMsgId, role: 'assistant', text: '' }
            : m
        ),
      }));
    } else {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: effectiveQuery,
        attachmentName: attachedFile?.name,
      };
      const assistantPlaceholder: ChatMessage = {
        id: aiMsgId,
        role: 'assistant',
        text: '',
      };
      updateConversation(targetConvId, (c) => {
        const isDefaultTitle = c.title === 'New Hackathon Chat';
        return {
          ...c,
          title: isDefaultTitle ? effectiveQuery.slice(0, 44) : c.title,
          messages: [...c.messages, userMsg, assistantPlaceholder],
        };
      });
    }

    setChatPhase('sending');
    setStreamingMsgId(aiMsgId);

    let firstChunkReceived = false;
    const timeoutState = { reason: '' };
    const totalTimeout = setTimeout(() => {
      timeoutState.reason = 'TIMEOUT: The AI response took too long. Please retry.';
      controller.abort();
    }, 38000);

    const requestPayload = {
      conversationId: targetConvId,
      mode: targetMode,
      message: effectiveQuery,
      history: cleanHistory,
      attachment: attachedFile,
    };

    try {
      const res = await authFetch('/api/gemini/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(requestPayload),
      });

      setChatPhase('generating');

      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(formatFriendlyError(errPayload?.error, res.status, errPayload?.code));
      }

      const contentType = res.headers.get('content-type') || '';
      if (!res.body || !contentType.includes('text/event-stream')) {
        const json = await res.json().catch(() => ({}));
        if (!json?.reply || !String(json.reply).trim()) {
          throw new Error('Unable to process the AI response. Please try again.');
        }
        updateConversation(targetConvId, (c) => ({
          ...c,
          messages: c.messages.map((m) => (m.id === aiMsgId ? { ...m, text: json.reply } : m)),
        }));
        setChatPhase('idle');
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let streamError: { message: string; code?: string } | null = null;

      const firstByteWatchdog = setTimeout(() => {
        if (!firstChunkReceived && !userCancelledRef.current) {
          timeoutState.reason = 'FIRST_BYTE_STALL';
          reader.cancel().catch(() => {});
        }
      }, 15000);

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const jsonStr = trimmed.slice(5).trim();
            if (!jsonStr) continue;

            try {
              const evt = JSON.parse(jsonStr);
              if (evt.type === 'delta' && evt.text) {
                firstChunkReceived = true;
                clearTimeout(firstByteWatchdog);
                accumulated += evt.text;
                updateConversation(targetConvId, (c) => ({
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === aiMsgId ? { ...m, text: accumulated } : m
                  ),
                }));
              } else if (evt.type === 'error') {
                firstChunkReceived = true;
                clearTimeout(firstByteWatchdog);
                streamError = { message: evt.error || 'AI streaming failed.', code: evt.code };
              } else if (evt.type === 'done' && evt.fullText && !accumulated) {
                firstChunkReceived = true;
                clearTimeout(firstByteWatchdog);
                accumulated = evt.fullText;
                updateConversation(targetConvId, (c) => ({
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === aiMsgId ? { ...m, text: accumulated } : m
                  ),
                }));
              }
            } catch {
              // ignore partial SSE JSON
            }
          }
        }
      } finally {
        clearTimeout(firstByteWatchdog);
      }

      if (!accumulated.trim() && !userCancelledRef.current && (timeoutState.reason === 'FIRST_BYTE_STALL' || !streamError)) {
        const reply = await fallbackNonStreamingChat(requestPayload, controller.signal);
        updateConversation(targetConvId, (c) => ({
          ...c,
          messages: c.messages.map((m) => (m.id === aiMsgId ? { ...m, text: reply } : m)),
        }));
        setChatPhase('idle');
        return;
      }

      if (streamError) {
        throw new Error(formatFriendlyError(streamError.message, undefined, streamError.code));
      }

      if (!accumulated.trim() && !userCancelledRef.current) {
        throw new Error('Unable to process the AI response. Please try again.');
      }

      setChatPhase('idle');
    } catch (err: any) {
      if (userCancelledRef.current) {
        updateConversation(targetConvId, (c) => ({
          ...c,
          messages: c.messages.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  text: m.text.trim()
                    ? `${m.text}\n\n*(Generation stopped)*`
                    : '*(Generation stopped by user)*',
                }
              : m
          ),
        }));
        setChatPhase('idle');
      } else {
        const errMessage = timeoutState.reason.startsWith('TIMEOUT:')
          ? 'The AI response took too long. Please retry.'
          : formatFriendlyError(err);

        updateConversation(targetConvId, (c) => ({
          ...c,
          messages: c.messages.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  text: errMessage,
                  isError: true,
                  retryPayload: { query: effectiveQuery, attachment: attachedFile },
                }
              : m
          ),
        }));
        setChatPhase('error');
      }
    } finally {
      clearTimeout(totalTimeout);
      setStreamingMsgId(null);
      abortControllerRef.current = null;
      setChatPhase((prev) => (prev === 'sending' || prev === 'generating' ? 'idle' : prev));
    }
  };

  const handleSendMessage = async (presetText?: string) => {
    if (loading) return;
    const textToSend = presetText ?? input;
    const fileToSend = presetText ? null : attachment;
    if (!textToSend.trim() && !fileToSend) return;

    if (!presetText) {
      setInput('');
      setAttachment(null);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }

    await sendMessageToConversation(
      activeConversation.id,
      activeConversation.mode,
      activeConversation.messages,
      textToSend,
      fileToSend
    );
  };

  const handleRetryMessage = async (errMsg: ChatMessage) => {
    if (loading || !errMsg.retryPayload) return;
    await sendMessageToConversation(
      activeConversation.id,
      activeConversation.mode,
      activeConversation.messages,
      errMsg.retryPayload.query,
      errMsg.retryPayload.attachment ?? null,
      errMsg.id
    );
  };

  const handleRegenerateLastResponse = async () => {
    if (loading) return;
    const msgs = activeConversation.messages;
    const lastIdx = msgs.length - 1;
    if (lastIdx < 1) return;
    const lastMsg = msgs[lastIdx];
    if (lastMsg.role !== 'assistant' || lastMsg.id.startsWith('welcome-')) return;

    let userText = '';
    for (let i = lastIdx - 1; i >= 0; i--) {
      if (msgs[i].role === 'user') {
        userText = msgs[i].text;
        break;
      }
    }
    if (!userText.trim()) return;

    await sendMessageToConversation(
      activeConversation.id,
      activeConversation.mode,
      msgs.slice(0, lastIdx),
      userText,
      null,
      lastMsg.id
    );
  };

  const activeModeConfig =
    MODE_OPTIONS.find((m) => m.id === activeConversation.mode) || MODE_OPTIONS[0];
  const isFreshConversation = activeConversation.messages.length <= 1;
  const lastMessage = activeConversation.messages[activeConversation.messages.length - 1];
  const canRegenerate =
    !loading &&
    lastMessage &&
    lastMessage.role === 'assistant' &&
    !lastMessage.isError &&
    !lastMessage.id.startsWith('welcome-') &&
    activeConversation.messages.length > 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#211A29]/60 backdrop-blur-xs sm:block hidden"
          />

          <motion.aside
            initial={{ x: '100%', opacity: 0.85 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.85 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[520px] bg-[#F8F5F0]/95 dark:bg-[#211A29]/95 backdrop-blur-2xl border-l border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 shadow-2xl flex flex-col justify-between"
          >
            {/* Header with Live Blinking Buddy Mascot */}
            <div className="p-4 border-b border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 bg-white/80 dark:bg-[#30253A]/90 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <BuddyMascot size="sm" mood={loading ? 'thinking' : 'friendly'} />
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-[#211A29] dark:text-[#F8F5F0] flex items-center gap-2 font-display">
                      <span className="truncate">Buddy · AI Mentor</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${
                          loading
                            ? 'bg-[#D5FF72] text-[#211A29] border-[#D5FF72] font-bold'
                            : 'bg-[#B9A1E8]/15 text-[#6D4DA8] dark:text-[#D5FF72] border-[#B9A1E8]/35'
                        }`}
                      >
                        {loading ? 'Thinking...' : 'Ready'}
                      </span>
                    </h3>
                    <p className="text-[11px] text-[#6E5C8A] dark:text-[#B9A1E8] truncate">
                      {activeModeConfig.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleStartNewConversation}
                    title="New conversation"
                    className="p-2 rounded-xl text-[#6E5C8A] dark:text-[#B9A1E8] hover:bg-[#B9A1E8]/15 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryOpen((v) => !v)}
                    title="Conversation history"
                    className={`p-2 rounded-xl cursor-pointer transition-colors ${
                      historyOpen
                        ? 'bg-[#D5FF72] text-[#211A29]'
                        : 'text-[#6E5C8A] dark:text-[#B9A1E8] hover:bg-[#B9A1E8]/15'
                    }`}
                  >
                    <History className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleClearCurrentConversation}
                    title="Reset conversation"
                    className="p-2 rounded-xl text-[#6E5C8A] dark:text-[#B9A1E8] hover:bg-[#B9A1E8]/15 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close AI Buddy"
                    className="p-2 text-[#8E7AAE] hover:text-[#211A29] dark:hover:text-[#F8F5F0] rounded-xl cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Mode Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {MODE_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      updateConversation(activeConversation.id, (c) => ({ ...c, mode: m.id }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all ${
                      activeConversation.mode === m.id
                        ? 'bg-[#D5FF72] text-[#211A29] shadow-md shadow-[#D5FF72]/20'
                        : 'bg-[#F8F5F0] dark:bg-[#211A29]/70 text-[#6E5C8A] dark:text-[#B9A1E8] hover:border-[#B9A1E8]/40 border border-transparent'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* History Panel OR Active Chat Feed */}
            {historyOpen ? (
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15">
                  <span className="text-xs font-bold text-[#211A29] dark:text-[#F8F5F0]">
                    Saved Conversations ({conversations.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleStartNewConversation}
                    className="px-2.5 py-1 rounded-xl bg-[#D5FF72] text-[#211A29] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Chat</span>
                  </button>
                </div>

                {conversations.map((conv) => {
                  const isSelected = conv.id === activeConversation.id;
                  return (
                    <div
                      key={conv.id}
                      onClick={() => {
                        handleStopGeneration();
                        setActiveConvId(conv.id);
                        setHistoryOpen(false);
                      }}
                      className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                        isSelected
                          ? 'bg-[#B9A1E8]/20 border-[#D5FF72]/60'
                          : 'bg-white dark:bg-[#30253A]/75 border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 hover:border-[#D5FF72]/45'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] truncate">
                          {conv.title}
                        </div>
                        <div className="text-[10px] text-[#6E5C8A] dark:text-[#8E7AAE] font-mono mt-0.5">
                          {conv.mode.toUpperCase()} · {conv.messages.length} msgs ·{' '}
                          {new Date(typeof conv.updatedAt === 'number' ? conv.updatedAt : Date.now()).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteConversation(conv.id, e)}
                        title="Delete conversation"
                        className="p-1.5 rounded-lg text-[#8E7AAE] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {activeConversation.messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex items-start gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    {m.role === 'user' ? (
                      <div className="w-7 h-7 rounded-xl bg-[#30253A] border border-[#B9A1E8]/30 text-[#D5FF72] flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </div>
                    ) : m.isError ? (
                      <div className="w-7 h-7 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/40 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </div>
                    ) : (
                      <BuddyMascot size="xs" mood={streamingMsgId === m.id && loading ? 'thinking' : 'friendly'} />
                    )}

                    <div
                      className={`p-3.5 rounded-2xl max-w-[85%] ${
                        m.role === 'user'
                          ? 'bg-gradient-to-r from-[#30253A] to-[#463456] border border-[#B9A1E8]/35 text-[#F8F5F0] shadow-md text-xs leading-relaxed whitespace-pre-wrap'
                          : m.isError
                            ? 'bg-rose-500/10 border border-rose-500/40 text-rose-700 dark:text-rose-200 text-xs space-y-2'
                            : 'glass-panel text-[#211A29] dark:text-[#F8F5F0]'
                      }`}
                    >
                      {m.attachmentName && (
                        <div className="mb-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#211A29]/40 text-[10px] font-mono text-[#D5FF72]">
                          <FileCode2 className="w-3 h-3" />
                          <span>{m.attachmentName}</span>
                        </div>
                      )}

                      {m.role === 'user' ? (
                        m.text
                      ) : m.isError ? (
                        <div className="space-y-2">
                          <p className="font-medium">{m.text}</p>
                          {m.retryPayload && (
                            <button
                              type="button"
                              onClick={() => handleRetryMessage(m)}
                              disabled={loading}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Retry Request</span>
                            </button>
                          )}
                        </div>
                      ) : m.text ? (
                        <MarkdownMessage content={m.text} />
                      ) : streamingMsgId === m.id && loading ? (
                        <div className="flex items-center gap-2.5 text-xs text-[#6D4DA8] dark:text-[#D5FF72] font-mono py-0.5">
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D5FF72] animate-bounce" />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#B9A1E8] animate-bounce"
                              style={{ animationDelay: '0.15s' }}
                            />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#8E7AAE] animate-bounce"
                              style={{ animationDelay: '0.3s' }}
                            />
                          </span>
                          <span>
                            {chatPhase === 'sending' ? 'Connecting to Buddy...' : 'Crafting answer...'}
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs text-[#8E7AAE] italic">No response received.</p>
                      )}
                    </div>
                  </motion.div>
                ))}

                {/* Regenerate Action on Latest Assistant Turn */}
                {canRegenerate && (
                  <div className="flex justify-start pl-10">
                    <button
                      type="button"
                      onClick={() => void handleRegenerateLastResponse()}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#30253A] hover:border-[#D5FF72]/50 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 text-[11px] font-semibold text-[#6E5C8A] dark:text-[#B9A1E8] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <RefreshCw className="w-3 h-3 text-[#6D4DA8] dark:text-[#D5FF72]" />
                      <span>Regenerate response</span>
                    </button>
                  </div>
                )}

                {/* Interactive Suggestion Cards */}
                {isFreshConversation && !loading && (
                  <div className="pt-2 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#6D4DA8] dark:text-[#D5FF72] uppercase tracking-widest">
                      <Sparkles className="w-3 h-3" />
                      <span>Suggested Prompts · {activeModeConfig.label}</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {activeModeConfig.prompts.map((qp) => (
                        <motion.button
                          key={qp}
                          type="button"
                          whileHover={{ x: 3 }}
                          onClick={() => handleSendMessage(qp)}
                          className="text-left px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#30253A]/75 hover:border-[#D5FF72]/50 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 text-xs text-[#211A29] dark:text-[#F8F5F0] transition-colors cursor-pointer flex items-center justify-between gap-2 group"
                        >
                          <span>{qp}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#8E7AAE] group-hover:text-[#D5FF72] shrink-0" />
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>
            )}

            {/* Composer Footer */}
            <div className="p-3.5 border-t border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 bg-white/95 dark:bg-[#211A29]/95 space-y-2">
              {uploadError && (
                <div className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-[11px] text-rose-500 flex items-center justify-between">
                  <span>{uploadError}</span>
                  <button type="button" onClick={() => setUploadError(null)} className="cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {attachment && (
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[#B9A1E8]/15 border border-[#B9A1E8]/40 text-[11px] text-[#30253A] dark:text-[#D5FF72] font-mono">
                  <span className="flex items-center gap-1.5 truncate">
                    <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{attachment.name}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="text-[#8E7AAE] hover:text-rose-400 cursor-pointer ml-2"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-end gap-2"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".js,.jsx,.ts,.tsx,.py,.c,.cpp,.h,.html,.css,.json,.md,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  title="Attach code or text file"
                  className="p-2.5 rounded-xl bg-[#F8F5F0] dark:bg-[#30253A] border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#D5FF72] disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  placeholder="Ask AI Buddy... (Enter to send, Shift+Enter for newline)"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (!loading && (input.trim() || attachment)) {
                        handleSendMessage();
                      }
                    }
                  }}
                  className="flex-1 bg-[#F8F5F0] dark:bg-[#30253A]/85 border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#211A29] dark:text-[#F8F5F0] focus:outline-none focus:border-[#D5FF72] resize-none max-h-[120px] leading-relaxed"
                />

                {loading ? (
                  <button
                    type="button"
                    onClick={handleStopGeneration}
                    title="Stop generation"
                    className="p-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl cursor-pointer shadow-md shrink-0"
                    aria-label="Stop generation"
                  >
                    <Square className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSendMessage()}
                    disabled={!input.trim() && !attachment}
                    aria-label="Send message"
                    className="p-2.5 bg-[#D5FF72] hover:brightness-105 text-[#211A29] rounded-xl disabled:opacity-50 cursor-pointer shadow-md shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </form>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
