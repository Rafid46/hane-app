import type { StructuredAiNoteContent } from '@/types/ai.types';
import type { BackendNoteItem, NoteItem } from '@/types/note.types';

function isStructuredContent(value: unknown): value is StructuredAiNoteContent {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function extractStructuredContent(content: unknown): StructuredAiNoteContent | null {
  if (isStructuredContent(content)) return content;
  if (typeof content === 'string') {
    const trimmed = content.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (isStructuredContent(parsed)) return parsed;
      } catch {
        return null;
      }
    }
  }
  return null;
}

const BOILERPLATE_LINE_PATTERNS = [
  /^-?\s*\*\*command\*\*\s*:/i,
  /^-?\s*\*\*action\*\*\s*:/i,
  /^-?\s*\*\*notes?\*\*\s*:.*\bplaceholder\b/i,
  /\bserving as a placeholder\b/i,
  /\bplaceholder for (?:additional )?future\b/i,
  /\bfeel free to expand this note\b/i,
  /\bentry titled\b.*\bhas been created\b/i,
  /^---+$/,
];

const BOILERPLATE_TEXT_PATTERNS = [
  /\bserving as a placeholder\b/i,
  /\bplaceholder for (?:additional )?future\b/i,
  /\bfeel free to expand this note\b/i,
  /\bentry titled\b.*\bhas been created\b/i,
  /^a note created for the entry\b/i,
];

function isBoilerplateText(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return BOILERPLATE_TEXT_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function cleanAiTextBlock(text: string, title: string): string {
  const normalizedTitle = title.trim().toLowerCase();
  const kept = text.split('\n').filter((line) => {
    const trimmed = line.trim();
    if (!trimmed) return true;
    const headingMatch = trimmed.match(/^#{1,6}\s+(.+)$/);
    if (headingMatch && headingMatch[1].trim().toLowerCase() === normalizedTitle) {
      return false;
    }
    if (trimmed.toLowerCase() === normalizedTitle) {
      return false;
    }
    return !BOILERPLATE_LINE_PATTERNS.some((pattern) => pattern.test(trimmed));
  });
  return kept.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export interface SanitizedAiNoteResult {
  title: string;
  content: StructuredAiNoteContent | string;
  serializedContent: string;
  plainText: string;
  hadChanges: boolean;
}

export function sanitizeAiNote(rawNote: {
  title?: string;
  content: unknown;
  plainText?: string;
  labels?: string[];
  labelId?: string | null;
  category?: string | null;
}): SanitizedAiNoteResult {
  const title = rawNote.title?.trim() || 'AI Generated Note';
  const hadLabels =
    (Array.isArray(rawNote.labels) && rawNote.labels.length > 0) ||
    Boolean(rawNote.labelId) ||
    Boolean(rawNote.category);

  const structured = extractStructuredContent(rawNote.content);
  if (structured) {
    const summary =
      structured.summary && !isBoilerplateText(structured.summary)
        ? structured.summary.trim()
        : undefined;
    const rawBody = structured.notes || structured.text || '';
    const cleanedBody = rawBody ? cleanAiTextBlock(rawBody, title) : '';
    const cleanedTakeaways = Array.isArray(structured.keyTakeaways)
      ? structured.keyTakeaways
          .map((item) => String(item).trim())
          .filter((item) => !isBoilerplateText(item))
      : [];

    const hasRemainingStructured =
      Boolean(summary) || Boolean(cleanedBody) || cleanedTakeaways.length > 0;

    const nextStructured: StructuredAiNoteContent = {
      ...(summary ? { summary } : {}),
      ...(cleanedBody ? { notes: cleanedBody } : {}),
      ...(cleanedTakeaways.length > 0 ? { keyTakeaways: cleanedTakeaways } : {}),
    };

    const nextPlainText = hasRemainingStructured
      ? cleanAiTextBlock(rawNote.plainText || formatNoteContentToText(nextStructured), title)
      : '';

    const serializedContent = hasRemainingStructured ? JSON.stringify(nextStructured) : '';

    const hadContentChanges =
      summary !== structured.summary ||
      cleanedBody !== rawBody.trim() ||
      cleanedTakeaways.length !== (structured.keyTakeaways?.length ?? 0);

    return {
      title,
      content: hasRemainingStructured ? nextStructured : '',
      serializedContent,
      plainText: nextPlainText,
      hadChanges: hadLabels || hadContentChanges,
    };
  }

  const rawString = typeof rawNote.content === 'string' ? rawNote.content : '';
  const cleanedString = rawString ? cleanAiTextBlock(rawString, title) : '';
  const cleanedPlainText = rawNote.plainText
    ? cleanAiTextBlock(rawNote.plainText, title)
    : cleanedString;

  return {
    title,
    content: cleanedString,
    serializedContent: cleanedString,
    plainText: cleanedPlainText,
    hadChanges:
      hadLabels ||
      cleanedString !== rawString.trim() ||
      cleanedPlainText !== (rawNote.plainText ?? '').trim(),
  };
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function formatNoteContentToText(content: unknown, plainText?: string): string {
  const structured = extractStructuredContent(content);
  if (structured) {
    if (plainText && plainText.trim()) return plainText.trim();
    const sections: string[] = [];
    if (structured.summary) sections.push(structured.summary);
    if (structured.notes || structured.text) {
      sections.push(structured.notes || structured.text || '');
    }
    if (Array.isArray(structured.keyTakeaways) && structured.keyTakeaways.length > 0) {
      sections.push(structured.keyTakeaways.map((item) => `• ${item}`).join('\n'));
    }
    return sections.join('\n\n').trim();
  }
  if (typeof content === 'string') {
    return stripHtmlToText(content) || plainText?.trim() || '';
  }
  return plainText?.trim() || '';
}

export function mapBackendNoteToNoteItem(note: BackendNoteItem): NoteItem {
  return {
    id: note.id,
    title: note.title || 'Untitled',
    parentId: note.parentId ?? null,
    labelId: note.labelId ?? null,
    boardX: typeof note.boardX === 'number' ? note.boardX : null,
    boardY: typeof note.boardY === 'number' ? note.boardY : null,
    labels:
      Array.isArray(note.labels) && note.labels.length > 0
        ? note.labels
        : note.label?.name
          ? [note.label.name]
          : note.category
            ? [note.category]
            : [],
    color: note.background || note.color,
    background: note.background || note.color,
    textColor: note.textColor,
    subNotes: (note.children || []).map(mapBackendNoteToNoteItem),
    files: (note.attachments || note.files || []).map((att, index) => ({
      id: att.id || `file-${note.id}-${index}`,
      name: att.fileName || att.name || 'attachment',
      type: att.mimeType || att.type || 'application/octet-stream',
      url: att.storageKey || att.url || '',
      size: att.size || 0,
    })),
    linkPreviews: note.linkPreviews || [],
    content: formatNoteContentToText(note.content, note.plainText),
    category: note.label?.name || note.category,
    isArchived: Boolean(note.isArchived),
    deletedAt: note.deletedAt ?? null,
  };
}

export function getNoteLabels(note: NoteItem): string[] {
  return Array.from(
    new Set([...(note.labels || []), ...(note.category ? [note.category] : [])].filter(Boolean))
  );
}

export function getCardTextColors(
  colorStr: string | undefined,
  defaultTitle: string,
  defaultBody: string
): { title: string; body: string; border: string } {
  if (!colorStr) {
    return {
      title: defaultTitle,
      body: defaultBody,
      border: 'rgba(255, 255, 255, 0.1)',
    };
  }

  let isDark = false;
  if (colorStr.startsWith('#')) {
    let hex = colorStr.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const num = parseInt(hex, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    isDark = luma < 140;
  } else if (colorStr.startsWith('hsl')) {
    const match = colorStr.match(/hsl[a]?\([^,]+,[^,]+,\s*([0-9.]+)%/);
    if (match) {
      isDark = parseFloat(match[1]) < 50;
    }
  }

  if (isDark) {
    return {
      title: '#FFFFFF',
      body: 'rgba(255, 255, 255, 0.85)',
      border: 'rgba(255, 255, 255, 0.15)',
    };
  }

  return {
    title: '#18181B',
    body: '#3F3F46',
    border: 'rgba(0, 0, 0, 0.1)',
  };
}
