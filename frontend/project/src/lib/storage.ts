export interface Conversation {
  id: string;
  roomId: number;
  messages: Array<{ sender: 'user' | 'ai'; content: string }>;
  createdAt: number;
  endedAt?: number;
}

const STORAGE_KEY = 'conversations';

export const storageManager = {
  getAllConversations(): Conversation[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveConversation(conversation: Conversation): void {
    try {
      const conversations = this.getAllConversations();
      const index = conversations.findIndex((c) => c.id === conversation.id);
      if (index >= 0) {
        conversations[index] = conversation;
      } else {
        conversations.push(conversation);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch (error) {
      console.error('Failed to save conversation:', error);
    }
  },

  getConversation(id: string): Conversation | undefined {
    const conversations = this.getAllConversations();
    return conversations.find((c) => c.id === id);
  },

  deleteConversation(id: string): void {
    try {
      const conversations = this.getAllConversations();
      const filtered = conversations.filter((c) => c.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  },

  clearAllConversations(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear conversations:', error);
    }
  },
};
