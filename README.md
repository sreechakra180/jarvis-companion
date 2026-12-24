# JARVIS Companion

A study companion that turns diary entries and study hours into levels and streaks.

<!-- demo:start -->
[![Watch the demo of JARVIS Companion](https://sreechakra180.github.io/project-videos/jarvis-companion/thumb.jpg)](https://sreechakra180.github.io/project-videos/jarvis-companion/)

**[Watch the video](https://sreechakra180.github.io/project-videos/jarvis-companion/)** (3:00, AI voice) · [Google Drive](https://drive.google.com/file/d/1aJYUpz7GJUPclWhjtmgSM0iSpeu5HbHL/view) · **[MP4 file](https://sreechakra180.github.io/project-videos/jarvis-companion/video.mp4)** · [Architecture](./ARCHITECTURE.md) · [Narration script](./DEMO_SCRIPT.md)

**Status:** Demo mode - interface tested with sample data
<!-- demo:end -->

## The problem

Long study plans are hard to stick to when progress is invisible.

## What it does

- Voice and text diary
- Points, levels and streaks
- Progress bars for each goal
- Google sign-in
- Mood and category for each entry

## How it works

```mermaid
flowchart LR
    n00["Web app<br/>React"]
    n10["Voice hook<br/>Speech to text"]
    n20["Diary<br/>Entries"]
    n21["Progress<br/>Hours and points"]
    n30["Supabase<br/>Accounts and tables"]
    n00 --> n10
    n10 --> n20
    n10 --> n21
    n20 --> n30
    n21 --> n30
```

| Part | Where | What it does |
|---|---|---|
| Dashboard | `jarvis-evolved-companion-main/src/pages/JarvisDashboard.tsx` | Main screen |
| Voice | `jarvis-evolved-companion-main/src/hooks/useJarvisVoice.ts` | Voice commands |
| Account | `jarvis-evolved-companion-main/src/hooks/useAuth.ts` | Profile and points |
| Diary | `jarvis-evolved-companion-main/src/components/VoiceDiary.tsx` | Entries |
| Progress | `jarvis-evolved-companion-main/src/components/ProgressDashboard.tsx` | Goals |

## Design decisions

- Points work the same for study, exercise and business goals
- Voice uses the browser, not a paid service

## Run it

```
cd jarvis-evolved-companion-main
npm install
npm run dev
```

## Built with

React, TypeScript, Vite, Supabase, Web Speech API, shadcn/ui

## Known limits

- Recorded with a local stand-in for Supabase and a sample profile
- Google sign-in and voice were not tested
