export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  status?: 'success' | 'error';
}

export type AIModel = 'claude' | 'qwen';

export interface ChatRequest {
  message: string;
  history?: Message[];
  model?: AIModel;
}

export interface ChatResponse {
  reply: string;
  timestamp: string;
  model: AIModel;
}
