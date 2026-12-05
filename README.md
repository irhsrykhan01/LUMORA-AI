# LUMORA AI

**Your AI. Your Possibilities.**

A responsive AI assistant workspace built with Next.js, TypeScript, and Google Gemini.

## Included
- Responsive AI chat workspace with light/dark themes
- Browser-local conversation history
- Standard Flash-Lite and optional Advanced model selection
- Server-side Gemini API calls; API key is never exposed to the browser
- Request validation and best-effort in-memory rate limiting
- Vercel-ready Next.js app

## Local setup
1. Use Node.js 20.9 or newer.
2. Run npm install.
3. Copy .env.example to .env.local and add your Google AI Studio API key.
4. Run npm run dev and open http://localhost:3000.

## Vercel
Import this repository, add GEMINI_API_KEY under Project Settings → Environment Variables, then deploy. Never commit a real API key.

## Model notes
Flash-Lite is the default to prioritize lower usage. Advanced mode uses a stronger Flash model only when explicitly selected. Model availability and free-tier quotas vary by project and can change; check Google AI Studio before launch.

## Production readiness
This is a working starter, not yet a complete unrestricted public multi-user service.
- Chat history is stored in browser local storage, not synced across devices.
- Registration, cloud database, file upload, web search, voice, and project workspace are not implemented yet.
- The included in-memory rate limiter is best-effort only and is not reliable across serverless instances. Add persistent rate limiting, authentication, usage budgets, and abuse monitoring before opening access broadly.
- Review current Gemini safety settings, quotas, and model availability before launch.

## License
MIT