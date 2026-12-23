export type BoardViewMode = 'masonry' | 'list';

export interface NoteFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

export interface LinkPreviewMetadata {
  url: string;
  title: string;
  description?: string;
  image?: string;
  favicon?: string;
  siteName?: string;
}

export interface Label {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  color?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  parentId: string | null;
  labelId?: string | null;
  boardX?: number | null;
  boardY?: number | null;
  color?: string;
  background?: string;
  textColor?: string;
  category?: string | null;
  labels?: string[];
  subNotes?: NoteItem[];
  files?: NoteFile[];
  linkPreviews?: LinkPreviewMetadata[];
  isArchived?: boolean;
  deletedAt?: string | null;
}

export interface NoteAttachmentPayload {
  fileName: string;
  mimeType: string;
  storageKey: string;
}

export interface NotePayload {
  title?: string;
  content?: string;
  plainText?: string;
  labels?: string[];
  background?: string;
  headerColor?: string;
  headerFont?: string;
  boardX?: number;
  boardY?: number;
  sortOrder?: number;
  parentId?: string | null;
  labelId?: string | null;
  isArchived?: boolean;
  attachments?: NoteAttachmentPayload[];
}

export interface BackendAttachment {
  id?: string;
  fileName?: string;
  mimeType?: string;
  storageKey?: string;
  name?: string;
  type?: string;
  url?: string;
  size?: number;
}

export interface BackendNoteItem {
  id: string;
  title: string;
  content: unknown;
  plainText?: string;
  parentId?: string | null;
  labelId?: string | null;
  boardX?: number | null;
  boardY?: number | null;
  labels?: string[];
  background?: string;
  color?: string;
  textColor?: string;
  category?: string | null;
  children?: BackendNoteItem[];
  label?: { id: string; name: string };
  attachments?: BackendAttachment[];
  files?: BackendAttachment[];
  linkPreviews?: LinkPreviewMetadata[];
  isArchived?: boolean;
  deletedAt?: string | null;
}
