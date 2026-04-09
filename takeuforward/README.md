# 🗓 Wall Calendar – Interactive React Component

A polished, interactive wall-calendar component built with React, inspired by the physical wall-calendar aesthetic.

**Live Demo Link (https://takeuforward-calender-chi.vercel.app/)

**🔗 Repository:** [github.com/Sravanip2165/TakeUForward](https://github.com/Sravanip2165/TakeUForward)

---

## ✨ Features

| Feature | Details |
|---|---|
| **Wall Calendar Aesthetic** | Hero image at top, calendar grid below — mirrors a physical wall calendar |
| **Day Range Selector** | Click a start date → click an end date. Hover preview shows the in-range days |
| **Integrated Notes** | General notes per month, date-specific notes, and range notes — all saveable & deletable |
| **Hero Image Manager** | 🖼 "Change Images" button lets you paste any image URL per month and preview it live |
| **Particle Background** | Animated canvas particle system for ambient depth |
| **Progress Bar** | Visual year-progress indicator below the hero |
| **Responsive** | Flexbox-based layout collapses gracefully on smaller screens |

---

## 🚀 Getting Started

### Clone & Run

```bash
git clone https://github.com/Sravanip2165/TakeUForward.git
cd TakeUForward
npm install
npm run dev
```

Open `http://localhost:5173` in your browser ✅

---

## 🖼 Changing Hero Images

### Method 1 – In the UI (runtime)
Click the **"🖼 Change Images"** button in the hero section. A modal opens where you can:
- Switch between all 12 months using the tab row
- Paste any direct image URL (Unsplash, Imgur, your own hosted image, etc.)
- See a live preview before applying
- Click **Apply Changes** to update

### Method 2 – In the code (hardcoded)
Open `src/App.jsx` and find the `DEFAULT_HERO_IMGS` array near the top:
```js
const DEFAULT_HERO_IMGS = [
  "https://...", // January  ← replace with your own URL
  "https://...", // February
  // ... one per month
];
```
Replace any URL with your own direct image link (`.jpg`, `.png`, `.webp`, etc.)

**Good free sources:**
- [Unsplash](https://unsplash.com) – right-click any image → Copy image address
- [Imgur](https://imgur.com) – upload & get direct link

---

## 📁 File Structure

```
TakeUForward/
├── src/
│   ├── App.jsx        ← entire Wall Calendar component
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── public/
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

No extra dependencies needed beyond React itself.

---

## 🎨 Design Choices

- **Dark theme** (`#0a0a0f` base) for a premium, focused feel
- **Accent color** `#ff6b35` (warm orange) — energetic but not aggressive
- **Particle canvas** adds subtle ambient motion without distracting
- **Progress bar** gives a year-at-a-glance orientation
- Inline `style` objects used throughout for portability (no CSS modules or Tailwind needed)
