import type { BackendNoteItem } from '@/types/note.types';

export interface StructuredAiNoteContent {
  summary?: string;
  notes?: string;
  keyTakeaways?: string[];
  text?: string;
}

export interface AiConvertPayload {
  text?: string;
  command?: string;
  saveToDb?: boolean;
  parentId?: string | null;
  labelId?: string | null;
  labels?: string[];
  background?: string;
  signal?: AbortSignal;
}

export interface AiGeneratedNoteDraft {
  id?: string;
  title: string;
  plainText: string;
  content: StructuredAiNoteContent | string;
  labels: string[];
  background?: string;
  labelId?: string | null;
}

export interface AiConvertResponse {
  success: boolean;
  note: BackendNoteItem | AiGeneratedNoteDraft;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
  note?: AiGeneratedNoteDraft;
  savedNoteId?: string;
  isSaved?: boolean;
  error?: string;
}
