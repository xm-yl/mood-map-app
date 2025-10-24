export interface Note {
  id: number;
  title: string;
  content: string;
  category: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  tags: string[];
  images: string[];
  isPublic: boolean;
  rating: number;
  likes: number;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}