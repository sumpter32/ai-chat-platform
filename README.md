# White-Label AI Chat Platform
## Adapted for Steven's Infrastructure

A self-hosted chatbot platform with multi-provider AI support. Build rebrandable AI chat experiences.

## Our Stack

```
┌─────────────────────────────────────────────────────────┐
│                      VERCEL                             │
│              (Frontend - Next.js 14)                    │
│                   Free hosting                          │
└─────────────────────┬───────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────┐
│                 VPS (62.72.3.118)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │   Next.js   │  │ PostgreSQL  │  │    Redis    │     │
│  │  API Routes │  │  (existing) │  │  (existing) │     │
│  │  Port 3001  │  │  Port 5433  │  │  Port 6380  │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│  ┌─────────────┐  ┌─────────────────────────────┐      │
│  │   Ollama    │  │        OpenRouter           │      │
│  │ Port 11434  │  │    (100+ models API)        │      │
│  │ Local LLMs  │  │ Claude, GPT-4, Gemini, etc  │      │
│  └─────────────┘  └─────────────────────────────┘      │
└─────────────────────────────────────────────────────────┘
```

## Features

- 🎨 **White-label** - Custom logo, colors, name per deployment
- 🤖 **Multi-bot** - Unlimited AI agents with custom prompts
- 🔌 **Multi-provider** - OpenRouter (100+ models) + Ollama (local/free)
- 📱 **Mobile-first** - Messaging app style UI
- 🖼️ **Share** - Generate social images from chats
- 🐳 **Docker-ready** - VPS backend containerized
- 💰 **Cost-optimized** - Gemini free tier for testing

## Tech Stack (Simplified)

- **Frontend:** Next.js 14 + TypeScript + Tailwind CSS → **Vercel**
- **Backend:** Next.js API routes (same codebase)
- **Database:** PostgreSQL (existing on VPS)
- **Cache/Queue:** Redis (existing on VPS)
- **AI Providers:** OpenRouter + Ollama + Gemini
- **Deployment:** Vercel (frontend) + Docker (API on VPS)

## Project Structure

```
ai-chat-platform/
├── app/                    # Next.js 14 App Router
│   ├── (chat)/            # Chat UI routes
│   ├── admin/             # Admin dashboard
│   └── api/               # API routes
├── components/            # React components
├── lib/                   # Utilities
│   ├── ai/               # Provider integrations
│   ├── db/               # Prisma client
│   └── auth/             # Authentication
├── prisma/               # Database schema
├── public/               # Static assets
└── docker/               # VPS deployment
```

## Quick Start

### 1. Clone
```bash
git clone https://github.com/sumpter32/ai-chat-platform
cd ai-chat-platform
npm install
```

### 2. Environment
```bash
cp .env.example .env.local
# Edit with:
# - DATABASE_URL (VPS PostgreSQL)
# - REDIS_URL (VPS Redis)
# - OPENROUTER_API_KEY
# - GOOGLE_API_KEY (Gemini - free)
```

### 3. Database
```bash
npx prisma migrate dev
npx prisma generate
```

### 4. Run
```bash
npm run dev
# http://localhost:3000
```

### 5. Deploy
```bash
# Frontend to Vercel
vercel --prod

# API to VPS (if separating)
docker compose up -d
```

## AI Providers

### OpenRouter (Production)
```
URL: https://openrouter.ai/api/v1
Key: sk-or-v1-xxx
Models: claude-3-opus, gpt-4-turbo, gemini-pro, llama-3, etc.
```

### Ollama (Free, Local)
```
URL: http://62.72.3.118:11434
Models: llama3, mistral, codellama, etc.
No API key needed, runs on VPS
```

### Gemini (Free Tier)
```
URL: https://generativelanguage.googleapis.com/v1beta
Key: GOOGLE_API_KEY
Free: 15 RPM flash, 2 RPM pro
Great for testing!
```

## Configuration

### Branding (Admin UI)
- Site name, logo, tagline
- Theme colors (primary, secondary, accent)
- Custom CSS
- Footer links

### Bots
- Name, avatar, greeting
- System prompt (versioned)
- Provider + model selection
- Temperature, max tokens
- Capabilities (vision, etc.)

## Deployment Options

### Option A: Full Vercel (Simplest)
- Everything on Vercel
- Uses Vercel Postgres + KV
- Best for: Quick launch, low traffic

### Option B: Hybrid (Recommended)
- Frontend: Vercel
- Database/Redis: VPS (existing)
- Best for: Cost efficiency, control

### Option C: Full VPS
- Everything on VPS via Docker
- Best for: Full control, high traffic

## Environment Variables

```env
# Database (VPS)
DATABASE_URL="postgresql://user:pass@62.72.3.118:5433/aichat"

# Redis (VPS)
REDIS_URL="redis://62.72.3.118:6380"

# Auth
JWT_SECRET="generate-a-strong-secret"
NEXTAUTH_SECRET="another-strong-secret"

# AI Providers
OPENROUTER_API_KEY="sk-or-v1-xxx"
GOOGLE_API_KEY="xxx"
OLLAMA_URL="http://62.72.3.118:11434"

# Branding defaults
NEXT_PUBLIC_SITE_NAME="AI Chat"
NEXT_PUBLIC_SITE_URL="https://chat.yourdomain.com"
```

## Why This Stack?

1. **One codebase** - Frontend + API in Next.js = simpler
2. **Free frontend hosting** - Vercel free tier is generous
3. **Existing infrastructure** - Uses your VPS Postgres/Redis
4. **Multiple AI options** - OpenRouter for variety, Ollama for free/private
5. **Easy to rebrand** - Config-driven theming
6. **Scalable** - Can split to microservices later if needed

## License
MIT
