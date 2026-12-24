import {
  type InfiniteData,
  type QueryClient,
  type QueryKey,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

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

function updateNoteInList(
  notes: NoteItem[],
  id: string,
  patch: Partial<NoteItem>
): NoteItem[] {
  return notes.map((item) => {
    if (item.id === id) {
      return { ...item, ...patch };
    }
    if (item.subNotes && item.subNotes.length > 0) {
      const nextSubNotes = updateNoteInList(item.subNotes, id, patch);
      if (nextSubNotes !== item.subNotes) {
        return { ...item, subNotes: nextSubNotes };
      }
    }
    return item;
  });
}

export function patchInfiniteNotesCache(
  queryClient: QueryClient,
  id: string,
  patch: Partial<NoteItem>
) {
  queryClient.setQueriesData<InfiniteData<InfiniteNotesPage>>(
    { queryKey: ['notes', 'infinite'] },
    (old) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          notes: updateNoteInList(page.notes, id, patch),
        })),
      };
    }
  );
}

interface UpdateNoteContext {
  previousQueries: [QueryKey, InfiniteData<InfiniteNotesPage> | undefined][];
}

export function useUpdateNote() {
  const queryClient = useQueryClient();

  return useMutation<
    BackendNoteItem[],
    Error,
    { id: string; payload: NotePayload },
    UpdateNoteContext
  >({
    mutationFn: async ({ id, payload }) => {
      const { data } = await api.put<NotesPageResponse>(NOTES.update(id), payload);
      return data.notes ?? [];
    },
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      const previousQueries = queryClient.getQueriesData<InfiniteData<InfiniteNotesPage>>({
        queryKey: ['notes', 'infinite'],
      });

      const patch: Partial<NoteItem> = {};
      if (payload.title !== undefined) {
        patch.title = payload.title;
      }
      if (payload.content !== undefined) {
        patch.content = payload.content;
      }
      if (payload.background !== undefined) {
        patch.background = payload.background || undefined;
        patch.color = payload.background || undefined;
      }
      if (payload.labels !== undefined) {
        patch.labels = payload.labels;
        patch.category = payload.labels[0] ?? null;
      }
      if (payload.labelId !== undefined) {
        patch.labelId = payload.labelId;
      }

      patchInfiniteNotesCache(queryClient, id, patch);
      return { previousQueries };
    },
    onError: (_err, _vars, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
      void queryClient.invalidateQueries({ queryKey: ['note', variables.id] });
    },
  });
}

function removeNoteFromList(notes: NoteItem[], id: string): NoteItem[] {
  return notes
    .filter((item) => item.id !== id)
    .map((item) => {
      if (item.subNotes && item.subNotes.length > 0) {
        const nextSubNotes = removeNoteFromList(item.subNotes, id);
        if (nextSubNotes.length !== item.subNotes.length) {
          return { ...item, subNotes: nextSubNotes };
        }
      }
      return item;
    });
}

function removeNoteFromInfiniteCache(queryClient: QueryClient, id: string) {
  queryClient.setQueriesData<InfiniteData<InfiniteNotesPage>>(
    { queryKey: ['notes', 'infinite'] },
    (old) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page) => {
          const nextNotes = removeNoteFromList(page.notes, id);
          const removedCount = page.notes.length - nextNotes.length;
          return {
            ...page,
            notes: nextNotes,
            total: Math.max(0, page.total - removedCount),
          };
        }),
      };
    }
  );
}

export function useArchiveNote() {
  const queryClient = useQueryClient();

  return useMutation<
    BackendNoteItem | undefined,
    Error,
    { id: string; isArchived: boolean },
    UpdateNoteContext
  >({
    mutationFn: async ({ id, isArchived }) => {
      const { data } = await api.patch<{ note?: BackendNoteItem }>(NOTES.archive(id), {
        isArchived,
      });
      return data?.note;
    },
    onMutate: async ({ id, isArchived }) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      const previousQueries = queryClient.getQueriesData<InfiniteData<InfiniteNotesPage>>({
        queryKey: ['notes', 'infinite'],
      });
      if (isArchived) {
        removeNoteFromInfiniteCache(queryClient, id);
      }
      return { previousQueries };
    },
    onError: (_err, _vars, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();

  return useMutation<BackendNoteItem[], Error, string, UpdateNoteContext>({
    mutationFn: async (id) => {
      const { data } = await api.delete<NotesPageResponse>(NOTES.delete(id));
      return data?.notes ?? [];
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      const previousQueries = queryClient.getQueriesData<InfiniteData<InfiniteNotesPage>>({
        queryKey: ['notes', 'infinite'],
      });
      removeNoteFromInfiniteCache(queryClient, id);
      return { previousQueries };
    },
    onError: (_err, _id, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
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
