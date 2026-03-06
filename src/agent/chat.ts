import OpenAI from "openai";
import { getConfig } from "../core/config.js";
import { getSessionMessages, addUserMessage, addAssistantMessage } from "../core/session.js";
import { logger } from "../core/logger.js";

let openai: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!openai) {
    const config = getConfig();
    openai = new OpenAI({
      apiKey: config.minimax.api_key,
      baseURL: config.minimax.base_url,
    });
  }
  return openai;
}

export interface ChatResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export async function chatWithAI(chatId: number, userMessage: string): Promise<ChatResponse> {
  const config = getConfig();
  const client = getOpenAIClient();

  addUserMessage(chatId, userMessage);

  const messages = getSessionMessages(chatId);

  logger.info(`Calling MiniMax API with ${messages.length} messages`);

  try {
    const response = await client.chat.completions.create({
      model: config.minimax.model,
      messages: messages,
      temperature: 0.7,
      max_tokens: 2048,
    });

    const content = response.choices[0]?.message?.content || "";

    if (content) {
      addAssistantMessage(chatId, content);
    }

    logger.info(`Received response: ${content.substring(0, 50)}...`);

    return {
      content,
      usage: response.usage
        ? {
            prompt_tokens: response.usage.prompt_tokens,
            completion_tokens: response.usage.completion_tokens,
            total_tokens: response.usage.total_tokens,
          }
        : undefined,
    };
  } catch (error) {
    logger.error("Failed to call MiniMax API", error);
    throw error;
  }
}
