import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { NOTES } from '@/constants/api.constant';
import { mapBackendNoteToNoteItem } from '@/features/notes/utils/note-content';
import api from '@/lib/axios';
import type { BackendNoteItem, NoteItem, NotePayload } from '@/types/note.types';

interface NotesPageResponse {
  notes?: BackendNoteItem[];
  total?: number;
}

interface InfiniteNotesPage {
  notes: NoteItem[];
  total: number;
  skip: number;
}

export function useInfiniteNotes(params: {
  keyword?: string;
  limit?: number;
  enabled?: boolean;
} = {}) {
  const { keyword = '', limit = 15, enabled = true } = params;

  return useInfiniteQuery<InfiniteNotesPage>({
    queryKey: ['notes', 'infinite', keyword, limit],
    queryFn: async ({ pageParam }) => {
      const skip = typeof pageParam === 'number' ? pageParam : 0;
      const searchParams = new URLSearchParams();
      if (keyword.trim()) searchParams.append('keyword', keyword.trim());
      searchParams.append('limit', String(limit));
      searchParams.append('skip', String(skip));

      const { data } = await api.get<NotesPageResponse>(
        `${NOTES.getAll}?${searchParams.toString()}`
      );
      const rawNotes = data.notes ?? [];
      return {
        notes: rawNotes.map(mapBackendNoteToNoteItem),
        total: typeof data.total === 'number' ? data.total : rawNotes.length,
        skip,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const currentCount = allPages.reduce((acc, page) => acc + page.notes.length, 0);
      if (currentCount < lastPage.total) {
        return currentCount;
      }
      return undefined;
    },
    enabled,
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: NotePayload) => {
      const { data } = await api.post<NotesPageResponse>(NOTES.create, payload);
      return data.notes ?? [];
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useUpdateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: NotePayload }) => {
      const { data } = await api.put<NotesPageResponse>(NOTES.update(id), payload);
      return data.notes ?? [];
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
      void queryClient.invalidateQueries({ queryKey: ['note', variables.id] });
    },
  });
}

export function useArchiveNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isArchived }: { id: string; isArchived: boolean }) => {
      const { data } = await api.patch<{ note?: BackendNoteItem }>(NOTES.archive(id), {
        isArchived,
      });
      return data.note;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<NotesPageResponse>(NOTES.delete(id));
      return data.notes ?? [];
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useArchivedNotes(enabled = true) {
  return useQuery<NoteItem[]>({
    queryKey: ['notes', 'archived'],
    queryFn: async () => {
      const { data } = await api.get<NotesPageResponse>(`${NOTES.getAll}?archived=true`);
      return (data.notes ?? []).map(mapBackendNoteToNoteItem);
    },
    enabled,
  });
}

export function useBinNotes(enabled = true) {
  return useQuery<NoteItem[]>({
    queryKey: ['notes', 'bin'],
    queryFn: async () => {
      const { data } = await api.get<NotesPageResponse>(`${NOTES.getAll}?trashed=true`);
      return (data.notes ?? []).map(mapBackendNoteToNoteItem);
    },
    enabled,
  });
}
