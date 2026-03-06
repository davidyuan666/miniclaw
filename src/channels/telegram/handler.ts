import { Context } from "grammy";
import { chatWithAI } from "../../agent/chat.js";
import { clearSession } from "../../core/session.js";
import { logger } from "../../core/logger.js";

export async function handleMessage(
  chatId: number,
  text: string,
  ctx: Context
): Promise<void> {
  if (text.startsWith("/start")) {
    await ctx.reply(
      "Hello! I'm your AI assistant powered by MiniMax.\n\n" +
        "Just send me a message and I'll respond!\n\n" +
        "Commands:\n" +
        "/clear - Clear conversation history\n" +
        "/help - Show this help"
    );
    return;
  }

  if (text.startsWith("/help")) {
    await ctx.reply(
      "Commands:\n" +
        "/start - Start a new conversation\n" +
        "/clear - Clear conversation history\n" +
        "/help - Show this help\n\n" +
        "Just send me any message and I'll respond!"
    );
    return;
  }

  if (text.startsWith("/clear")) {
    clearSession(chatId);
    await ctx.reply("Conversation history cleared!");
    logger.info(`Cleared session for chat ${chatId}`);
    return;
  }

  await ctx.api.sendChatAction(chatId, "typing");

  try {
    const response = await chatWithAI(chatId, text);

    if (response.content) {
      await ctx.reply(response.content);
      logger.info(`Sent response to chat ${chatId}`);
    } else {
      await ctx.reply("I didn't get a response. Please try again.");
    }
  } catch (error) {
    logger.error("Error in handleMessage", error);
    await ctx.reply("Sorry, I encountered an error. Please try again later.");
  }
}
