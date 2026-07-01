export interface User {
  id: string;
  name: string;
  avatar: string; // Emoji
  color: string;  // Tailwind class for bg/text
  room: string;   // Room ID
  x: number;      // Coordinates on canvas
  y: number;
  isSimulated?: boolean;
  activity?: string;
}

export interface Message {
  id: string;
  author: string;
  avatar?: string;
  text: string;
  timestamp: number;
  isOwn?: boolean;
  isSystem?: boolean;
  room?: string; // Room context
  isPrivate?: boolean;
}

export interface RadioStation {
  id: string;
  name: string;
  genre: string;
  bitrate: string;
  url: string;
}

export interface Room {
  id: string;
  name: string;
  icon: string;
  description: string;
  x: number; // Percentages on the visual layout
  y: number;
  color: string; // Tailwind styling for borders/bg
  companionName: string;
  companionAvatar: string;
  companionRole: string;
}

export interface StickyNote {
  id: string;
  text: string;
  color: string;
  author: string;
}
