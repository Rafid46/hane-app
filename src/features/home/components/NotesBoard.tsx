import { X } from 'lucide-react-native';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Spacing } from '@/constants/theme';
import { EmptyNotesState } from '@/features/home/components/EmptyNotesState';
import { NoteCard } from '@/features/notes/components/NoteCard';
import { useTheme } from '@/hooks/use-theme';
import type { BoardViewMode, Label, NoteItem } from '@/types/note.types';

interface NotesBoardProps {
  notes: NoteItem[];
  viewMode: BoardViewMode;
  isLoading: boolean;
  isRefreshing: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  selectedLabel: Label | null;
  onClearLabel: () => void;
  onRefresh: () => void;
  onLoadMore: () => void;
  onSelectNote: (note: NoteItem) => void;
  onOpenNoteActions: (note: NoteItem) => void;
  onOpenAddNote: () => void;
}

export function NotesBoard({
  notes,
  viewMode,
  isLoading,
  isRefreshing,
  isFetchingNextPage,
  hasNextPage,
  selectedLabel,
  onClearLabel,
  onRefresh,
  onLoadMore,
  onSelectNote,
  onOpenNoteActions,
  onOpenAddNote,
}: NotesBoardProps) {
  const theme = useTheme();

  const flattenedNotes: NoteItem[] = [];
  notes.forEach((note) => {
    flattenedNotes.push(note);
    if (note.subNotes && note.subNotes.length > 0) {
      flattenedNotes.push(...note.subNotes);
    }
  });

  const leftColumn: NoteItem[] = [];
  const rightColumn: NoteItem[] = [];
  flattenedNotes.forEach((note, index) => {
    if (index % 2 === 0) {
      leftColumn.push(note);
    } else {
      rightColumn.push(note);
    }
  });

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.brandAccent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[
        styles.contentContainer,
        flattenedNotes.length === 0 && styles.emptyContainer,
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={theme.brandAccent}
        />
      }>
      {selectedLabel ? (
        <View style={styles.filterBar}>
          <View
            style={[
              styles.filterChip,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
              },
            ]}>
            <View
              style={[
                styles.filterDot,
                { backgroundColor: selectedLabel.color || theme.brandAccent },
              ]}
            />
            <Text style={[styles.filterText, { color: theme.text }]}>
              {selectedLabel.name}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear label filter"
              hitSlop={8}
              onPress={onClearLabel}>
              <X size={14} color={theme.textSecondary} />
            </Pressable>
          </View>
        </View>
      ) : null}

      {flattenedNotes.length === 0 ? (
        <View style={styles.emptyWrap}>
          <EmptyNotesState selectedLabel={selectedLabel} onGetStarted={onOpenAddNote} />
        </View>
      ) : viewMode === 'masonry' ? (
        <View style={styles.masonryRow}>
          <View style={styles.masonryColumn}>
            {leftColumn.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                compact
                onPress={() => onSelectNote(note)}
                onOpenActions={() => onOpenNoteActions(note)}
              />
            ))}
          </View>
          <View style={styles.masonryColumn}>
            {rightColumn.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                compact
                onPress={() => onSelectNote(note)}
                onOpenActions={() => onOpenNoteActions(note)}
              />
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.listColumn}>
          {flattenedNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onPress={() => onSelectNote(note)}
              onOpenActions={() => onOpenNoteActions(note)}
            />
          ))}
        </View>
      )}

      {hasNextPage ? (
        <Pressable
          accessibilityRole="button"
          disabled={isFetchingNextPage}
          onPress={onLoadMore}
          style={[
            styles.loadMoreButton,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}>
          {isFetchingNextPage ? (
            <ActivityIndicator size="small" color={theme.brandAccent} />
          ) : (
            <Text style={[styles.loadMoreText, { color: theme.text }]}>Load more</Text>
          )}
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: 116,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  filterBar: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.four,
  },
  masonryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  masonryColumn: {
    flex: 1,
    gap: 12,
  },
  listColumn: {
    gap: 12,
  },
  loadMoreButton: {
    marginTop: Spacing.three,
    height: 42,
    borderRadius: 9999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
