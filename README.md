# Our Little Forever — Happy New Year, Devi Ji ❤️

An interactive, cinematic 3D romantic journey built with **React**, **Vite**, **Three.js**, **React Three Fiber**, **GSAP**, and **Framer Motion**.

---

## 1. How to Run Locally

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite (typically `http://localhost:5173`).

To test the production build locally:

```bash
npm run build
npm run preview
```

---

## 2. Where to Add Photographs

All photographs are served from `public/assets/photos/`:

- `public/assets/photos/memory-01.jpg` — Checkpoint 1 (Our Beginning)
- `public/assets/photos/memory-02.jpg` — Checkpoint 2 (Our Little Fights)
- `public/assets/photos/memory-03.jpg` — Checkpoint 3 (The Love Behind Everything)
- `public/assets/photos/memory-04.jpg` — Checkpoint 4 (My Devi Ji)
- `public/assets/photos/memory-05.jpg` — Checkpoint 5 (A Promise For Tomorrow)
- `public/assets/photos/final-couple.jpg` — Final Forever Scene

You can replace any of these files with your own `.jpg` or `.png` photos, or point to different filenames in `src/config/storyConfig.js`. Portrait and landscape orientations are both supported automatically without stretching faces.

---

## 3. Where to Add the Song

Place your audio file at:

- `public/assets/audio/our-song.mp3`

Or update `AUDIO_CONFIG.src` and `AUDIO_CONFIG.title` in `src/config/storyConfig.js`.

---

## 4. How to Change Checkpoint Messages

Open `src/config/storyConfig.js` and edit the `CHECKPOINTS` array. Each checkpoint object lets you customize:

- `title`
- `locationName`
- `photo`
- `messages` (array of paragraphs)
- `cameraPos`, `lookAt`, `framePos`, and `timeOfDay`

---

## 5. How to Customize the Proposal & Final Message

In `src/config/storyConfig.js`:

- Edit `PROPOSAL_CONFIG` to customize the proposal heading, paragraphs, question, button labels, and the playful `noMessages` array.
- Edit `FINAL_CONFIG` to customize the final New Year letter, signature, and tagline.

---

## 6. How to Deploy on Vercel

This project includes a pre-configured `vercel.json` for Vite SPA routing.

1. Push this repository to GitHub/GitLab/Bitbucket (or use the Vercel CLI: `npx vercel`).
2. Import the project in [Vercel](https://vercel.com).
3. Keep the defaults:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy** to get your live public HTTPS link to share with Shraddha. ❤️
