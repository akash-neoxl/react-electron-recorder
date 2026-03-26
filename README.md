# React Electron Recorder

A React + TypeScript + Electron screen and webcam recorder app with Material UI (MUI).

---

## Run App

```bash
yarn dev
```

Starts the React dev server, compiles Electron, and launches the app.

---

## Prerequisites

You need either **Yarn** or **npm** installed on your machine.

### Install Yarn

```bash
npm install -g yarn
```

Or via Homebrew (macOS):

```bash
brew install yarn
```

### Verify Installation

```bash
yarn --version
# or
npm --version
```

---

## Getting Started

### 1. Install Dependencies

Using Yarn (recommended):

```bash
yarn install
```

Using npm:

```bash
npm install
```

### 2. Start Development Server

Or use the combined dev command (starts React + compiles + launches Electron):

```bash
yarn dev
```

react app Using Yarn:

```bash
yarn start
```

react app Using npm:

```bash
npm start
```

The app will open at **http://localhost:3000**

### 3. Electron Development Server

```bash
yarn electron:compile && yarn electron:start
```

---

## Demo

**App running:**
Screen Recording 2026-03-26 at 11.49.36 PM

**Output folder after saving a recording:**

```
testing electron recording/
├── screen.webm       — raw screen capture
├── webcam.webm       — raw webcam capture
└── final.mp4         — merged output (screen + webcam picture-in-picture)
```

---

## Known Limitations

See [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md)
