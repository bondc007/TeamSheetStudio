import express from 'express';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs/promises';
import type {TeamSheetData} from './src/team';

const app = express();
const port = 3030;
const root = process.cwd();
const outputDirectory = path.join(root, 'out');
let bundlePromise: Promise<string> | null = null;
let rendering = false;

app.use(express.json({limit: '2mb'}));
app.use('/renders', express.static(outputDirectory));

const getBundle = () => {
  bundlePromise ??= bundle({entryPoint: path.join(root, 'src', 'index.ts')});
  return bundlePromise;
};

const safeSlug = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 42) || 'team-sheet';

const isTeamSheet = (value: unknown): value is TeamSheetData => {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<TeamSheetData>;
  return Array.isArray(candidate.redPlayers) && Array.isArray(candidate.whitePlayers);
};

app.post('/api/render', async (request, response) => {
  if (rendering) {
    response.status(409).json({error: 'A video is already rendering. Please wait for it to finish.'});
    return;
  }
  if (!isTeamSheet(request.body)) {
    response.status(400).json({error: 'The team sheet must contain team details and exactly 11 starters.'});
    return;
  }

  rendering = true;
  try {
    await fs.mkdir(outputDirectory, {recursive: true});
    const serveUrl = await getBundle();
    const inputProps = request.body;
    const composition = await selectComposition({serveUrl, id: 'TeamSheet', inputProps});
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${safeSlug(inputProps.teamName)}-${safeSlug(inputProps.redTeamName)}-vs-${safeSlug(inputProps.whiteTeamName)}-${stamp}.mp4`;
    const outputLocation = path.join(outputDirectory, filename);

    await renderMedia({composition, serveUrl, codec: 'h264', outputLocation, inputProps, crf: 18, concurrency: '50%'});
    response.json({filename, url: `/renders/${encodeURIComponent(filename)}`});
  } catch (error) {
    console.error(error);
    response.status(500).json({error: error instanceof Error ? error.message : 'Video render failed.'});
  } finally {
    rendering = false;
  }
});

app.get('/api/health', (_request, response) => response.json({ok: true, rendering}));
app.listen(port, '127.0.0.1', () => console.log(`Render service ready at http://127.0.0.1:${port}`));
