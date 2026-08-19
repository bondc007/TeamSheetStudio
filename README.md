# Team Sheet Studio

A reusable 12-second, 1080 × 1920 animated team sheet for weekly red-vs-white football games. It includes a live browser editor and local MP4 export.

## Run the app

```powershell
npm install
npm run app
```

Open `http://127.0.0.1:5173`.

## What you can edit

- Red Team and White Team names
- Both player lists and shirt numbers
- Optional captain for either team
- Event title, competition and fixture strapline
- Intro, roster and footer wording
- Red, white, background and accent colours
- Optional footer notes

Blank player names are hidden, so the animation works for smaller-sided games as well as 11-a-side teams. There is no formation or positional information.

## Animation

The video uses a matchday-poster sequence:

1. Short event opener
2. Full-screen Red Team roster
3. Full-screen White Team roster
4. Red-vs-white end card

The original stadium texture is stored locally in `public/assets/`. The composition also supports an optional transparent player image through the player's `photo` field in `src/team.ts`; without one, it uses a finished typographic team-name treatment.

## Preview and export

Open Remotion Studio:

```powershell
npm run studio
```

Render the default MP4:

```powershell
npm run render
```

The video is written to `out/team-sheet.mp4`. Render a preview still with `npm run still`.

The editor's **Export MP4** button starts the local render service and creates a timestamped download in `out/`.
