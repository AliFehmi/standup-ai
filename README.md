# StandupAI 🎙️

> Describe your day in plain English. Let AI do the formatting.

StandupAI is a developer tool that takes your free-form daily update and structures it into a clean standup format — automatically enriched with your GitHub commits.

---

## What It Does

1. **You type freely** — no format required. Just tell it what you did.
2. **AI structures it** — into "Did / Doing / Blockers" format.
3. **GitHub enrichment** — optionally auto-detects your commits to pre-fill context.
4. **History** — every standup saved, searchable.
5. **Weekly reports** — AI-generated narrative summaries for your 1:1s.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| AI | Claude (via Anthropic SDK) |
| Database | PostgreSQL + Prisma |
| Auth | NextAuth.js (GitHub OAuth) |
| Styling | Tailwind CSS |

---

## Project Structure

```
standup-ai/
├── app/
│   ├── api/
│   │   ├── standup/route.ts     # POST standup, GET history
│   │   └── weekly/route.ts      # GET weekly report
│   ├── dashboard/page.tsx       # Main standup input page
│   ├── history/page.tsx         # Past standups
│   └── weekly/page.tsx          # Weekly summary view
├── lib/
│   ├── agents/
│   │   ├── standup-agent.ts     # AI structuring agent (Claude)
│   │   └── weekly-agent.ts      # Weekly summary agent (Claude)
│   ├── github.ts                # GitHub commit fetcher
│   ├── auth.ts                  # NextAuth config
│   └── db.ts                    # Prisma client
├── prisma/
│   └── schema.prisma            # DB schema
└── components/
    ├── ui/                      # Shared UI components
    └── standup/                 # Standup-specific components
```

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/standup-ai.git
cd standup-ai
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
# fill in your values
```

### 3. Set up the database

```bash
npx prisma migrate dev --name init
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Roadmap

Built with [Devplan](https://devplan.com) — features are specced and tracked there.

- [x] Core standup structuring agent
- [x] GitHub commit enrichment
- [x] History view
- [ ] Weekly report generation
- [ ] Slack integration (post standup to channel)
- [ ] Team view (see your whole team's standups)
- [ ] Mobile-friendly PWA

---

## License

MIT
