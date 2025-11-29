const API_BASE_URL = 'http://localhost:8080';

export interface ChatRoom {
  id: number;
  created_at: string;
  status: string;
}

export const api = {
  async getRooms(): Promise<ChatRoom[]> {
    const response = await fetch(`${API_BASE_URL}/rooms`);
    if (!response.ok) {
      throw new Error('Failed to fetch rooms');
    }
    return response.json();
  },

  async sendMessage(roomId: number, userPrompt: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/${roomId}/chat?userPrompt=${encodeURIComponent(userPrompt)}`, {
      method: 'POST',
    });
    if (!response.ok) {
      throw new Error('Failed to send message');
    }
    return response.text();
  },
};
