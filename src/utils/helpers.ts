import { NOTE_COLORS, ROTATIONS, NoteColor } from '../types';

export function randomColor(): NoteColor {
  return NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
}

export function randomRotation(): number {
  return ROTATIONS[Math.floor(Math.random() * ROTATIONS.length)];
}

export function generatePosition(index: number): { x: number; y: number } {
  const cols = 4;
  const col = index % cols;
  const row = Math.floor(index / cols);
  const baseX = 60 + col * 320;
  const baseY = 60 + row * 340;
  const jitterX = Math.floor(Math.random() * 40) - 20;
  const jitterY = Math.floor(Math.random() * 40) - 20;
  return { x: baseX + jitterX, y: baseY + jitterY };
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function debounce<T extends (...args: any[]) => any>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

export function getStatusEmoji(status: string): string {
  switch (status) {
    case 'Inbox': return '💡';
    case 'Exploring': return '🌱';
    case 'In Progress': return '🎨';
    case 'Done': return '✨';
    case 'Parked': return '😴';
    default: return '💡';
  }
}

export function getTapeStyle(index: number): { color: string; rotation: number; position: string } {
  const tapes = [
    { color: '#F3BFCF', rotation: -15, position: 'top-left' },
    { color: '#FFF0B8', rotation: 10, position: 'top-right' },
    { color: '#E5DDF8', rotation: -8, position: 'top-center' },
    { color: '#DDEFE2', rotation: 12, position: 'top-left' },
    { color: '#DCE8F8', rotation: -5, position: 'top-right' },
    { color: '#F8DDE5', rotation: 7, position: 'top-center' },
  ];
  return tapes[index % tapes.length];
}

export function getCategoryColor(category: string): string {
  const map: Record<string, string> = {
    'Design': '#F3BFCF',
    'Content': '#FFF0B8',
    'Side Project': '#E5DDF8',
    'Learning': '#DDEFE2',
    'Work': '#DCE8F8',
    'Life': '#F8DDE5',
    'Random': '#FFF0B8',
    'Uncategorized': '#F8DDE5',
  };
  return map[category] || '#F8DDE5';
}
