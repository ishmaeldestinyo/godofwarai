# 🛸 Guard of Aliens

A fast-paced space defense game built with React Native. Protect your alien colony from relentless enemy waves!

---

## 📁 Project Structure

```
GuardOfAliens/
├── App.js                          ← Root component & screen router
├── package.json
├── android/
│   └── app/src/main/res/values/
│       └── strings.xml             ← Android string resources
└── src/
    └── screens/
        ├── HomeScreen.js           ← Main menu with animations
        ├── GameScreen.js           ← Game loop, controls, collision
        └── GameOverScreen.js       ← Score reveal & rank system
```

---

## 🎮 Gameplay

| Element      | Description |
|-------------|-------------|
| 🚀 Player   | Your ship at the bottom — drag horizontally to move |
| 👾 Colony   | 3 aliens in the middle with 3 HP each (9 shields total) |
| 👹 Enemies  | Spawn from the top; kill your aliens or escape to drain shields |
| ⚡ Auto-fire | Your ship fires automatically — just focus on positioning |
| 🌊 Waves    | Enemies get faster every 150 points |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- React Native CLI
- Android Studio (for Android) or Xcode (for iOS)

### Install & Run

```bash
# Install dependencies
npm install

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

---

## 🎨 Design System

| Token       | Value       | Usage              |
|------------|-------------|-------------------|
| Background  | `#050A18`   | Deep space navy    |
| Primary     | `#00FF9D`   | Bullets, shields   |
| Danger      | `#FF3D71`   | Game over, low HP  |
| Electric    | `#3D9BFF`   | UI accents         |
| Gold        | `#FFD700`   | Wave label, best   |
| Dim text    | `#7A9CC0`   | Secondary labels   |

---

## 🏆 Rank System

| Score   | Rank        |
|--------|-------------|
| 0       | 🌑 RECRUIT  |
| 1–99   | 🌒 CADET    |
| 100–299| ⭐ GUARDIAN |
| 300–599| 🌟 COMMANDER|
| 600–999| 💫 ADMIRAL  |
| 1000+  | 🏆 LEGEND   |

---

## 📦 Dependencies

Zero third-party dependencies — built entirely with core React Native APIs:

- `Animated` — all screen transitions and game effects
- `PanResponder` — touch drag controls
- `requestAnimationFrame` — 60fps game loop
- `StyleSheet` — themed UI components