# MiniClaw

A simple AI assistant gateway with Telegram + MiniMax.

## Quick Start

### 1. Install Dependencies

```bash
cd miniclaw
npm install
```

### 2. Configure

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env`:
- `TELEGRAM_BOT_TOKEN`: Get from [@BotFather](https://t.me/BotFather)
- `MINIMAX_API_KEY`: Get from [MiniMax Platform](https://platform.minimax.io)

### 3. Run

```bash
# Development
npm run dev

# Production
npm run build
npm run start
```

### 4. Test

Open Telegram and start chatting with your bot!

## Commands

- `/start` - Start a new conversation
- `/clear` - Clear conversation history  
- `/help` - Show help

## Project Structure

```
miniclaw/
├── src/
│   ├── cli/           # CLI commands
│   ├── core/          # Core modules (config, db, session, logger)
│   ├── channels/      # Message channels (Telegram)
│   ├── agent/        # AI agent (MiniMax integration)
│   └── gateway/      # HTTP gateway
├── config/           # Configuration files
├── data/             # SQLite database
└── package.json
```

## Architecture

```
User Message → Telegram Bot → Message Handler
    → Session (SQLite) → AI Agent (MiniMax API)
    → Response → Telegram Reply
```
