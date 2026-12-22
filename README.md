# React Learning Dashboard

A local React + Vite learning tracker with:
- Computer Fundamentals, Linux Fundamentals and Cybersecurity courses
- Sequential lesson unlocking (finish one lesson to unlock the next)
- YouTube search links for starter lessons
- Add your own video URLs
- Lesson notes and progress saved in browser localStorage

## Requirements
- Node.js LTS (install from https://nodejs.org/)
- VS Code

## Run locally
1. Extract this ZIP file.
2. Open the extracted `react-learning-dashboard` folder in VS Code.
3. Open Terminal > New Terminal.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL shown in the terminal, usually `http://localhost:5173`.

## How to use
- Select a course from the sidebar or course cards.
- Select the first unlocked lesson.
- Click **Find videos on YouTube**. It opens a YouTube search for that lesson.
- After watching, click **Mark as completed**.
- The next lesson unlocks automatically.
- Click **Add video link** to add your own title and URL.
- Write notes in the notes box. Notes and progress are saved in this browser.

## Important
This starter version uses YouTube search links rather than claiming that a specific video has been vetted. Choose a suitable beginner-friendly video from the search results. Progress is stored locally in the browser on this device, not in an online account. Clearing browser site data may remove it.
