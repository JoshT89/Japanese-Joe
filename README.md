# Japanese Joe (ジョーの日本語道場) ⛩️

A mobile-first, offline-capable Japanese learning Progressive Web App (PWA) crafted specifically to take **Joe** from complete beginner to reading Hiragana, sounding natural, and holding real Tokyo survival conversations.

## Why This Curriculum Works (Research-Backed Pedagogy)
1. **Drop Romaji Early ("Training Wheels" Slider):** Full Romaji → Tap Hint → Pure Kana Ninja Mode.
2. **Dual-Coding Hiragana Mnemonics + Finger Calligraphy:** All 46 Hiragana taught in 5-symbol chunks with visual stories, stroke hints, Katakana twins, and a touch drawing pad.
3. **Mora Rhythm & Pitch Accent Studio:** Interactive metronome clapper & visual pitch contours for minimal pairs (`おじさん` vs `おじいさん`, `きて` vs `きって`, `ビル` vs `ビール`, `はし` chopsticks vs bridge).
4. **High-Frequency Survival Phrases & Visual Particle LEGOs:** Word-by-word tappable breakdowns, cultural tips, and interactive Tokyo roleplay conversations.
5. **Active Recall & Spaced Repetition (SRS):** Smart Daily Review, Hiragana Blitz, Audio Ear Trainer, and Sentence LEGO Builder — all saved locally on your phone!

## Run Locally (Computer + Phone on Same Wi-Fi)
Double-click `START_APP.bat`, or run:
```bash
npm install
npm run dev
```
Open the **Network** URL shown in the terminal (e.g. `http://192.168.x.x:5173`) on your phone's browser!

## Put It On Joe's Phone Permanently (Free & Offline!)
1. Run `npm run build` — this creates a self-contained static site inside `dist/`.
2. Drag and drop the `dist/` folder onto [Netlify Drop](https://app.netlify.com/drop) (or Vercel / GitHub Pages).
3. Open the link on Joe's iPhone (Safari → **Share → Add to Home Screen**) or Android (Chrome → **Install App**). It launches full-screen like a native app and works offline!
