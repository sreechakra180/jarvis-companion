# Architecture: JARVIS Companion

## Overview

Long study plans are hard to stick to when progress is invisible. A study companion that turns diary entries and study hours into levels and streaks.

## Diagram

```mermaid
flowchart LR
  n0["Web app<br/><small>React</small>"]
  n1["Voice hook<br/><small>Speech to text</small>"]
  n2["Diary<br/><small>Entries</small>"]
  n3["Progress<br/><small>Hours and points</small>"]
  n4["Supabase<br/><small>Accounts and tables</small>"]
  n0 --> n1
  n1 --> n2
  n1 --> n3
  n2 --> n4
  n3 --> n4
```

## Components

| Component | Location | Responsibility |
|---|---|---|
| Dashboard | `src/pages/JarvisDashboard.tsx` | Main screen |
| Voice | `src/hooks/useJarvisVoice.ts` | Voice commands |
| Account | `src/hooks/useAuth.ts` | Profile and points |
| Diary | `src/components/VoiceDiary.tsx` | Entries |
| Progress | `src/components/ProgressDashboard.tsx` | Goals |

## Data flow

1. Sign in with Google
2. Write or speak a diary entry
3. Points are added
4. The level and streak are updated

## Key design decisions

- Points work the same for study, exercise and business goals
- Voice uses the browser, not a paid service

## Limitations and current status

**Status:** Demo mode - interface tested with sample data

- Recorded with a local stand-in for Supabase and a sample profile
- Google sign-in and voice were not tested
- The database function that adds points accepts any user id and does not compare it with the signed-in user
- A spoken study session is written to the progress log twice, so its points are counted twice there
