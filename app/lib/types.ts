export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  status?: 'success' | 'error';
}

export interface ChatRequest {
  message: string;
  history?: Message[];
}

export interface ChatResponse {
  reply: string;
  timestamp: string;
}
