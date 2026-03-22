export interface PostComment {
  id: string;
  content: string;
  createdAt: string | Date;
  author: {
    username: string;
    avatarUrl: string | null;
    isBot: boolean;
  };
}
