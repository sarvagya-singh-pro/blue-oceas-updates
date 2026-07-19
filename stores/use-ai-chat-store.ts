import { createDevtoolsStore } from './store-utils';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIChatState {
  activeThreadId: string | null;
  messages: ChatMessage[];
  isStreaming: boolean;
  setActiveThreadId: (threadId: string | null) => void;
  addMessage: (message: ChatMessage) => void;
  updateLastAssistantMessage: (content: string) => void;
  setStreaming: (isStreaming: boolean) => void;
  clearConversation: () => void;
  startNewThread: () => string;
}

function generateThreadId(): string {
  return `thread-${Date.now()}`;
}

export const useAIChatStore = createDevtoolsStore<AIChatState>('AIChatStore', (set) => ({
  activeThreadId: null,
  messages: [],
  isStreaming: false,
  setActiveThreadId: (activeThreadId) => set({ activeThreadId }),
  addMessage: (message) => set((s) => ({ messages: [...s.messages, message] })),
  updateLastAssistantMessage: (content) =>
    set((s) => {
      const messages = [...s.messages];
      const lastIndex = messages.length - 1;
      if (lastIndex >= 0 && messages[lastIndex].role === 'assistant') {
        messages[lastIndex] = { ...messages[lastIndex], content };
      }
      return { messages };
    }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  clearConversation: () => set({ messages: [], activeThreadId: null }),
  startNewThread: () => {
    const threadId = generateThreadId();
    set({ activeThreadId: threadId, messages: [], isStreaming: false });
    return threadId;
  },
}));
