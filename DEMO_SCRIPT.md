# Demo script: JARVIS Companion

Video: [watch the video](https://sreechakra180.github.io/project-videos/jarvis-companion/) (3:00, 1080p)

| Time | On screen | Narration |
|---|---|---|
| 0:00 | Study once, get logged twice | I found this bug by reading the code. One spoken study session writes two lines to the log, each with the same points. |
| 0:08 | The idea, on the live app | Long study plans are hard, because progress is invisible. This companion shows it like a game. |
| 0:14 | The idea, on the live app | You see a level, a streak, and a bar for each goal. The profile is a sample. |
| 0:20 | The idea, on the live app | Below are the diary and the voice button. |
| 0:24 | What it can do | These are the main features. Voice and text diary. Points, levels and streaks. Progress bars for each goal. |
| 0:33 | What it can do | Also: Google sign-in. Mood and category for each entry. |
| 0:38 | Architecture | The web app has a voice hook, which listens and speaks. |
| 0:42 | Architecture | Each command ends in the diary, or in the progress log. |
| 0:46 | Architecture | Supabase stores the data. For this recording, a local stand-in takes its place. |
| 0:53 | One run, step by step | Here is one run, step by step. Sign in with Google. Write or speak a diary entry. |
| 1:00 | One run, step by step | Then: points are added. The level and streak are updated. |
| 1:05 | How the code is organised | The code has 5 main parts: dashboard, voice, account, diary and progress. |
| 1:11 | How the code is organised | The best place to start reading is the first one. Its job: main screen. |
| 1:17 | What you can say | There is no model here. The code looks for words. Say remember, and the sentence goes into the diary. |
| 1:24 | What you can say | The answer is a friendly fixed sentence. |
| 1:28 | Reading hours from speech | For study time, it finds the number before the word hours. That works for two hours, but not when two is written as a word. |
| 1:36 | Counted twice | Here I found a bug. A study session is written to the log. |
| 1:41 | Counted twice | Then this call adds the points, and writes a second line to the same log. So the points appear twice. |
| 1:48 | Levels in the database | The level is calculated in the database, not in the browser. That is the right place. |
| 1:54 | Levels in the database | But the function accepts any user id. It should check that the id belongs to the caller. |
| 2:00 | Design choices | Why is it built this way? Points work the same for study, exercise and business goals. |
| 2:07 | Design choices | Another choice: voice uses the browser, not a paid service. |
| 2:11 | Size and tools | It is built with React, TypeScript, Vite, Supabase and Web Speech API. |
| 2:17 | Size and tools | In total, it has about 6,113 lines of code in 79 files. There are no automated tests yet. |
| 2:26 | What a reviewer should know | The tables themselves are protected: each user can only read their own rows. |
| 2:30 | What a reviewer should know | Fix the function, because it runs with higher rights than the user. |
| 2:35 | What a reviewer should know | Voice and the Google login were not tested here. They need a microphone and a real account. And there are no automated tests. |
| 2:43 | Run it yourself | To run it yourself, there are two commands. You find them in the README. |
| 2:49 | Run it yourself | Its status today: demo mode, interface tested with sample data. |
| 2:54 | Closing card | Two small fixes, one in the voice hook and one in the database, and the game is fair. |

<!-- detailed-video:end -->
