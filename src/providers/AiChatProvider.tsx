import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useAppUser } from '@/providers/UserProvider';
import type { AiChatMessage } from '@/types/ai.types';

interface AiChatContextValue {
  messages: AiChatMessage[];
  setMessages: Dispatch<SetStateAction<AiChatMessage[]>>;
  input: string;
  setInput: Dispatch<SetStateAction<string>>;
  autoSave: boolean;
  setAutoSave: Dispatch<SetStateAction<boolean>>;
  clearChat: () => void;
}

const AiChatContext = createContext<AiChatContextValue>({
  messages: [],
  setMessages: () => {},
  input: '',
  setInput: () => {},
  autoSave: true,
  setAutoSave: () => {},
  clearChat: () => {},
});

export function AiChatProvider({ children }: { children: ReactNode }) {
  const { isSignedIn } = useAppUser();
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [autoSave, setAutoSave] = useState(true);

  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  useEffect(() => {
    if (!isSignedIn) {
      setMessages([]);
      setInput('');
      setAutoSave(true);
    }
  }, [isSignedIn]);

  const value = useMemo<AiChatContextValue>(
    () => ({
      messages,
      setMessages,
      input,
      setInput,
      autoSave,
      setAutoSave,
      clearChat,
    }),
    [messages, input, autoSave, clearChat]
  );

  return <AiChatContext.Provider value={value}>{children}</AiChatContext.Provider>;
}

export function useAiChat() {
  return useContext(AiChatContext);
}
