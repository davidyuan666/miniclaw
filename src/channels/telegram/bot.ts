import { Bot, Context } from "grammy";
import { getConfig } from "../../core/config.js";
import { logger } from "../../core/logger.js";
import { chatWithAI } from "../../agent/chat.js";
import { handleMessage } from "./handler.js";

let bot: Bot | null = null;

export function getBot(): Bot {
  if (!bot) {
    const config = getConfig();
    bot = new Bot(config.telegram.bot_token);
    setupBot(bot);
  }
  return bot;
}

function setupBot(bot: Bot): void {
  bot.on("message:text", async (ctx: Context) => {
    const chatId = ctx.chat?.id;
    const text = ctx.message?.text;

    if (!chatId || !text) return;

    logger.info(`Received message from ${chatId}: ${text.substring(0, 30)}...`);

    try {
      await handleMessage(chatId, text, ctx);
    } catch (error) {
      logger.error("Error handling message", error);
      await ctx.reply("Sorry, something went wrong. Please try again.");
    }
  });

  bot.on("message", async (ctx: Context) => {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    await ctx.reply("I can only process text messages for now.");
  });

  bot.catch((err) => {
    logger.error("Bot error", err);
  });
}

export async function startBot(): Promise<void> {
  const bot = getBot();
  logger.info("Starting Telegram bot...");

  await bot.api.setMyCommands([
    { command: "start", description: "Start a new conversation" },
    { command: "clear", description: "Clear conversation history" },
    { command: "help", description: "Show help information" },
  ]);

  await bot.start();
  logger.info("Telegram bot started successfully!");
}

export async function stopBot(): Promise<void> {
  if (bot) {
    await bot.stop();
    bot = null;
    logger.info("Telegram bot stopped");
  }
}
