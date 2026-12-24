import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { AiChatDrawer } from '@/features/ai/components/AiChatDrawer';
import { LabelsSidebarDrawer } from '@/features/home/components/LabelsSidebarDrawer';
import { NotesBoard } from '@/features/home/components/NotesBoard';
import { WorkspaceDock } from '@/features/home/components/WorkspaceDock';
import { WorkspaceHeader } from '@/features/home/components/WorkspaceHeader';
import { NoteActionsDrawer } from '@/features/notes/components/NoteActionsDrawer';
import { NoteEditorModal } from '@/features/notes/components/NoteEditorModal';
import { useCreateLabel, useDeleteLabel, useLabels } from '@/features/notes/hooks/useLabels';
import {
  patchInfiniteNotesCache,
  useArchivedNotes,
  useArchiveNote,
  useBinNotes,
  useCreateNote,
  useDeleteNote,
  useInfiniteNotes,
  useUpdateNote,
} from '@/features/notes/hooks/useNotes';
import { getNoteLabels } from '@/features/notes/utils/note-content';
import { useAppUser } from '@/providers/UserProvider';
import type { BoardViewMode, Label, NoteItem } from '@/types/note.types';

export default function HomeScreen() {
  const queryClient = useQueryClient();
  const { isSignedIn, isSyncing } = useAppUser();
  const canFetch = Boolean(isSignedIn && !isSyncing);

  const [viewMode, setViewMode] = useState<BoardViewMode>('masonry');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedLabel, setSelectedLabel] = useState<Label | null>(null);
  const [isLabelsOpen, setIsLabelsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [createdAiNotes, setCreatedAiNotes] = useState<NoteItem[]>([]);
  const [actionNote, setActionNote] = useState<NoteItem | null>(null);
  const [editorNote, setEditorNote] = useState<NoteItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const {
    data: notesData,
    isLoading: isNotesLoading,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteNotes({
    keyword: debouncedQuery,
    limit: 15,
    enabled: canFetch,
  });

  const { data: labels = [], isLoading: isLabelsLoading } = useLabels(canFetch);
  const { data: archivedNotes = [] } = useArchivedNotes(canFetch);
  const { data: binNotes = [] } = useBinNotes(canFetch);

  const createLabelMutation = useCreateLabel();
  const deleteLabelMutation = useDeleteLabel();
  const createNoteMutation = useCreateNote();
  const updateNoteMutation = useUpdateNote();
  const archiveNoteMutation = useArchiveNote();
  const deleteNoteMutation = useDeleteNote();

  const allNotes = useMemo(() => {
    const fetched = notesData?.pages.flatMap((page) => page.notes) ?? [];
    const extras = createdAiNotes.filter(
      (created) => !fetched.some((item) => item.id === created.id)
    );
    return [...extras, ...fetched];
  }, [notesData, createdAiNotes]);

  const totalNotesCount = useMemo(() => {
    const firstTotal = notesData?.pages[0]?.total;
    if (!debouncedQuery.trim() && typeof firstTotal === 'number') {
      return Math.max(firstTotal, allNotes.length);
    }
    return allNotes.length;
  }, [notesData, debouncedQuery, allNotes.length]);

  const displayedNotes = useMemo(() => {
    if (!selectedLabel) return allNotes;
    const targetName = selectedLabel.name.toLowerCase();
    const targetId = selectedLabel.id;
    return allNotes.filter((note) => {
      const matchesLabelId = note.labelId === targetId;
      const matchesCategory = note.category?.toLowerCase() === targetName;
      const matchesLabelsArray = note.labels?.some(
        (label) => label.toLowerCase() === targetName || label === targetId
      );
      const subNoteMatches = note.subNotes?.some(
        (sub) =>
          sub.labelId === targetId ||
          sub.category?.toLowerCase() === targetName ||
          sub.labels?.some(
            (label) => label.toLowerCase() === targetName || label === targetId
          )
      );
      return matchesLabelId || matchesCategory || matchesLabelsArray || subNoteMatches;
    });
  }, [allNotes, selectedLabel]);

  const handleOpenAddNote = () => {
    setEditorNote(null);
    setIsEditorOpen(true);
  };

  const handleOpenEditNote = (note: NoteItem) => {
    setEditorNote(note);
    setIsEditorOpen(true);
  };

  const handleOpenNoteById = (noteId: string) => {
    const target =
      allNotes.find((item) => item.id === noteId) ??
      allNotes.flatMap((item) => item.subNotes ?? []).find((item) => item.id === noteId);
    if (target) {
      handleOpenEditNote(target);
    }
  };

  const handleCreateNote = (data: {
    title: string;
    content: string;
    background?: string;
    labelId?: string | null;
    labels?: string[];
  }) => {
    createNoteMutation.mutate(
      {
        title: data.title,
        content: data.content,
        plainText: data.content,
        background: data.background,
        labelId: data.labelId,
        labels: data.labels,
        parentId: null,
      },
      {
        onSuccess: () => {
          setIsEditorOpen(false);
          setEditorNote(null);
        },
      }
    );
  };

  const handleAutoSaveNote = (data: {
    id: string;
    title: string;
    content: string;
    background?: string;
    labelId?: string | null;
    labels?: string[];
  }) => {
    updateNoteMutation.mutate({
      id: data.id,
      payload: {
        title: data.title,
        content: data.content,
        plainText: data.content,
        background: data.background ?? '',
        labelId: data.labelId,
        labels: data.labels,
      },
    });
  };

  const syncLocalNotePatch = (noteId: string, patch: Partial<NoteItem>) => {
    setActionNote((prev) => (prev?.id === noteId ? { ...prev, ...patch } : prev));
    setCreatedAiNotes((prev) =>
      prev.map((item) => (item.id === noteId ? { ...item, ...patch } : item))
    );
  };

  const resolveRealLabelId = (labelNames: string[], extraLabel?: Label): string | null => {
    if (labelNames.length === 0) return null;
    const primaryName = labelNames[0].toLowerCase();
    if (extraLabel && extraLabel.name.toLowerCase() === primaryName) {
      return extraLabel.id;
    }
    const matched = labels.find(
      (item) => item.name.toLowerCase() === primaryName && !item.id.startsWith('temp-label-')
    );
    return matched?.id ?? null;
  };

  const handleChangeNoteColor = (note: NoteItem, color?: string) => {
    syncLocalNotePatch(note.id, { color, background: color });
    updateNoteMutation.mutate({
      id: note.id,
      payload: {
        title: note.title,
        content: note.content,
        plainText: note.content,
        background: color ?? '',
      },
    });
  };

  const handleToggleNoteLabel = (note: NoteItem, label: Label) => {
    const current = getNoteLabels(note);
    const exists = current.includes(label.name);
    const nextLabels = exists
      ? current.filter((item) => item !== label.name)
      : [...current, label.name];
    const nextLabelId = resolveRealLabelId(
      nextLabels,
      !label.id.startsWith('temp-label-') ? label : undefined
    );

    syncLocalNotePatch(note.id, {
      labels: nextLabels,
      labelId: nextLabelId,
      category: nextLabels[0] ?? null,
    });

    updateNoteMutation.mutate({
      id: note.id,
      payload: {
        title: note.title,
        content: note.content,
        plainText: note.content,
        labels: nextLabels,
        labelId: nextLabelId,
      },
    });
  };

  const handleAddNoteLabel = (note: NoteItem, rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;

    const current = getNoteLabels(note);
    const existingLabel = labels.find(
      (item) => item.name.toLowerCase() === trimmed.toLowerCase()
    );

    if (existingLabel) {
      const nextLabels = Array.from(new Set([...current, existingLabel.name]));
      const nextLabelId = resolveRealLabelId(
        nextLabels,
        !existingLabel.id.startsWith('temp-label-') ? existingLabel : undefined
      );

      syncLocalNotePatch(note.id, {
        labels: nextLabels,
        labelId: nextLabelId,
        category: nextLabels[0] ?? null,
      });

      updateNoteMutation.mutate({
        id: note.id,
        payload: {
          title: note.title,
          content: note.content,
          plainText: note.content,
          labels: nextLabels,
          labelId: nextLabelId,
        },
      });
      return;
    }

    const nextLabels = Array.from(new Set([...current, trimmed]));
    const optimisticPatch: Partial<NoteItem> = {
      labels: nextLabels,
      category: nextLabels[0] ?? null,
    };

    syncLocalNotePatch(note.id, optimisticPatch);
    patchInfiniteNotesCache(queryClient, note.id, optimisticPatch);

    createLabelMutation.mutate(
      { name: trimmed },
      {
        onSuccess: (data) => {
          const createdLabel = data.label;
          const nextLabelId = resolveRealLabelId(nextLabels, createdLabel);
          syncLocalNotePatch(note.id, { labelId: nextLabelId });
          updateNoteMutation.mutate({
            id: note.id,
            payload: {
              title: note.title,
              content: note.content,
              plainText: note.content,
              labels: nextLabels,
              labelId: nextLabelId,
            },
          });
        },
        onError: () => {
          void queryClient.invalidateQueries({ queryKey: ['notes'] });
        },
      }
    );
  };

  const handleArchiveNote = (note: NoteItem) => {
    setActionNote(null);
    setCreatedAiNotes((prev) => prev.filter((item) => item.id !== note.id));
    archiveNoteMutation.mutate({ id: note.id, isArchived: true });
  };

  const handleDeleteNote = (note: NoteItem) => {
    setActionNote(null);
    setCreatedAiNotes((prev) => prev.filter((item) => item.id !== note.id));
    deleteNoteMutation.mutate(note.id);
  };

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <WorkspaceHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          hasActiveLabel={Boolean(selectedLabel)}
          onOpenLabels={() => setIsLabelsOpen(true)}
        />

        <NotesBoard
          notes={displayedNotes}
          viewMode={viewMode}
          isLoading={isNotesLoading || isSyncing}
          isRefreshing={isRefetching && !isFetchingNextPage}
          isFetchingNextPage={isFetchingNextPage}
          hasNextPage={Boolean(hasNextPage)}
          selectedLabel={selectedLabel}
          onClearLabel={() => setSelectedLabel(null)}
          onRefresh={() => {
            void refetch();
          }}
          onLoadMore={() => {
            if (hasNextPage && !isFetchingNextPage) {
              void fetchNextPage();
            }
          }}
          onSelectNote={handleOpenEditNote}
          onOpenNoteActions={setActionNote}
          onOpenAddNote={handleOpenAddNote}
        />
      </SafeAreaView>

      <WorkspaceDock
        currentView={viewMode}
        hasActiveLabel={Boolean(selectedLabel)}
        isAiActive={isAiOpen}
        onOpenLabels={() => setIsLabelsOpen(true)}
        onSelectView={setViewMode}
        onOpenAddNote={handleOpenAddNote}
        onOpenAi={() => setIsAiOpen(true)}
      />

      <AiChatDrawer
        visible={isAiOpen}
        notesCount={totalNotesCount}
        onClose={() => setIsAiOpen(false)}
        onNoteCreated={(createdNote) => {
          setCreatedAiNotes((prev) => [
            createdNote,
            ...prev.filter((item) => item.id !== createdNote.id),
          ]);
        }}
        onOpenNote={handleOpenNoteById}
      />

      <LabelsSidebarDrawer
        visible={isLabelsOpen}
        labels={labels}
        isLoading={isLabelsLoading}
        selectedLabel={selectedLabel}
        archivedCount={archivedNotes.length}
        binCount={binNotes.length}
        onClose={() => setIsLabelsOpen(false)}
        onSelectLabel={setSelectedLabel}
        onCreateLabel={(name) => createLabelMutation.mutate({ name })}
        onDeleteLabel={(id) => deleteLabelMutation.mutate(id)}
      />

      <NoteActionsDrawer
        note={actionNote}
        labels={labels}
        isArchiving={archiveNoteMutation.isPending}
        isDeleting={deleteNoteMutation.isPending}
        onClose={() => setActionNote(null)}
        onEdit={handleOpenEditNote}
        onChangeColor={handleChangeNoteColor}
        onToggleLabel={handleToggleNoteLabel}
        onAddLabel={handleAddNoteLabel}
        onArchive={handleArchiveNote}
        onDelete={handleDeleteNote}
      />

      <NoteEditorModal
        visible={isEditorOpen}
        note={editorNote}
        defaultLabel={selectedLabel}
        isSaving={createNoteMutation.isPending || updateNoteMutation.isPending}
        onClose={() => {
          setIsEditorOpen(false);
          setEditorNote(null);
        }}
        onCreate={handleCreateNote}
        onAutoSave={handleAutoSaveNote}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
});
