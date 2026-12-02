export type IdeaStatus = 'Inbox' | 'Exploring' | 'In Progress' | 'Done' | 'Parked';
export type IdeaCategory = 'Design' | 'Content' | 'Side Project' | 'Learning' | 'Work' | 'Life' | 'Random' | 'Uncategorized';
export type IdeaPriority = 'Low' | 'Medium' | 'High';

export const NOTE_COLORS = ['#F8DDE5', '#FFF0B8', '#E5DDF8', '#DDEFE2', '#DCE8F8', '#F3BFCF'] as const;
export type NoteColor = typeof NOTE_COLORS[number];

export const ROTATIONS = [-3, -2, -1, 0, 1, 2, 3] as const;

export const CATEGORIES: IdeaCategory[] = ['Design', 'Content', 'Side Project', 'Learning', 'Work', 'Life', 'Random', 'Uncategorized'];
export const PRIORITIES: IdeaPriority[] = ['Low', 'Medium', 'High'];
export const STATUSES: IdeaStatus[] = ['Inbox', 'Exploring', 'In Progress', 'Done', 'Parked'];

export interface Idea {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: IdeaCategory;
  status: IdeaStatus;
  priority: IdeaPriority | null;
  inspiration_url: string | null;
  canvas_x: number;
  canvas_y: number;
  rotation: number;
  note_color: NoteColor;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export type HistoryAction = 'created' | 'edited' | 'completed' | 'deleted' | 'status_changed';

export interface IdeaHistory {
  id: string;
  idea_id: string | null;
  user_id: string;
  action: HistoryAction;
  idea_title: string | null;
  old_status: IdeaStatus | null;
  new_status: IdeaStatus;
  details: Record<string, unknown> | null;
  changed_at: string;
}

export interface IdeaFormData {
  title: string;
  description: string;
  category: IdeaCategory;
  priority: IdeaPriority | null;
  inspiration_url: string;
}
