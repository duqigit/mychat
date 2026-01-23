export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  status?: 'success' | 'error';
}

export type AIModel = 'claude' | 'qwen';

// Claude 模型选项
export type ClaudeModel =
  | 'claude-sonnet-4-5-20250929'
  | 'claude-opus-4-5-20251101'
  | 'claude-3-5-sonnet-20241022'
  | 'claude-3-5-haiku-20241022';

// 模型配置
export interface ModelConfig {
  id: string;
  name: string;
  description: string;
  provider: AIModel;
}

export const CLAUDE_MODELS: ModelConfig[] = [
  {
    id: 'claude-opus-4-5-20251101',
    name: 'Claude 4.5 Opus',
    description: '最强大的 Claude 模型，适合复杂任务',
    provider: 'claude',
  },
];

export const QWEN_MODELS: ModelConfig[] = [
  {
    id: 'qwen-turbo',
    name: '通义千问 Turbo',
    description: '快速响应的通用模型',
    provider: 'qwen',
  },
  {
    id: 'qwen-plus',
    name: '通义千问 Plus',
    description: '增强版模型',
    provider: 'qwen',
  },
  {
    id: 'qwen-max',
    name: '通义千问 Max',
    description: '最强大的通义千问模型',
    provider: 'qwen',
  },
];

export const ALL_MODELS = [...CLAUDE_MODELS, ...QWEN_MODELS];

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
