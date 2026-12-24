// Scrapes the CreepCast YouTube channel into src/data/episodes.json.
// Only new videos are fetched in detail; pass --full to refresh everything.
// If YouTube rate limits the run, progress is saved and a later run picks up the rest.
import { readFile, writeFile } from 'node:fs/promises';

const CHANNEL = 'https://www.youtube.com/@CreepPodcast/videos';
const OUT = new URL('../src/data/episodes.json', import.meta.url);
const HEADERS = {
  'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140 Safari/537.36',
  'accept-language': 'en-US,en',
  cookie: 'SOCS=CAI',
};
const DELAY_MS = 750;

class RateLimitError extends Error {}

const EXTRA = /^(best of|reacting to|off the record|welcome to)|responds to/i;
const STORY_HOST = /reddit\.com\/r\/\w+\/(comments|s)\/|creepypasta\.fandom\.com\/wiki\/(?!Category:)|scp-wiki|scpwiki|\.blogspot\.com|\.wordpress\.com|kowabana\.net\/\d/i;
const STORY_LINE = /\b(read|story|stories|watch)\b/i;
const NOT_STORY = /#ad|sponsor|\bcode\b|% off|patreon|podcasts|spotify|more from|more of|and read more|other stories|rest of their|more stories|your (fan )?stories|fan stories|credit|trailer|puppet show|support the author|^buy /i;
const UNNAMED = 'Read the story';
// Links the channel put on the wrong video.
const WRONG_LINKS = { u4CdQo0Rfbo: ['https://thesickland.blogspot.com/'] };

async function request(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { ...HEADERS, ...init.headers } });
  if (res.status === 429) {
    throw new RateLimitError('YouTube is rate limiting requests');
  }
  if (!res.ok) {
    throw new Error(`${res.status} from ${url}`);
  }
  return res;
}

/** Collects every value stored under `key`, at any depth. */
function findAll(node, key, out = []) {
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k === key) {
        out.push(v);
      }
      findAll(v, key, out);
    }
  }
  return out;
}

function match(text, pattern, what) {
  const found = text.match(pattern)?.[1];
  if (!found) {
    throw new Error(`Could not find ${what}; YouTube's page layout may have changed.`);
  }
  return found;
}

const toSeconds = (text) => text.split(':').reduce((total, part) => total * 60 + Number(part), 0);

async function listVideos() {
  const html = await (await request(CHANNEL)).text();
  const key = match(html, /"INNERTUBE_API_KEY":"([^"]+)/, 'API key');
  const clientVersion = match(html, /"INNERTUBE_CLIENT_VERSION":"([^"]+)/, 'client version');
  let page = JSON.parse(match(html, /var ytInitialData = (\{.*?\});<\/script>/s, 'initial data')).contents;

  const videos = new Map();
  while (page) {
    for (const item of findAll(page, 'lockupViewModel')) {
      const duration = findAll(item, 'thumbnailBadgeViewModel').map((b) => b.text).find((t) => /^[\d:]+$/.test(t));
      // No duration means it's live or still upcoming.
      if (duration) {
        videos.set(item.contentId, {
          id: item.contentId,
          rawTitle: item.metadata.lockupMetadataViewModel.title.content,
          durationSeconds: toSeconds(duration),
        });
      }
    }
    const token = findAll(findAll(page, 'continuationItemRenderer'), 'token')[0];
    if (!token) {
      break;
    }
    const res = await request(`https://www.youtube.com/youtubei/v1/browse?key=${key}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        context: { client: { clientName: 'WEB', clientVersion, hl: 'en', gl: 'US' } },
        continuation: token,
      }),
    });
    page = (await res.json()).onResponseReceivedActions;
  }
  return [...videos.values()];
}

function storyLinks(id, description) {
  const links = new Map();
  let heading = '';
  for (const line of description.split('\n').map((l) => l.trim())) {
    if (!line) {
      continue;
    }
    const urls = line.match(/https?:\/\/[^\s)]+?(?=https?:\/\/|[\s)]|$)/g) ?? [];
    const text = line.replace(/https?:\/\/\S+/g, '').trim();
    const context = text || heading;
    for (const url of urls) {
      const isStory = !NOT_STORY.test(context) && (STORY_HOST.test(url) || STORY_LINE.test(context));
      if (isStory && !WRONG_LINKS[id]?.includes(url)) {
        links.set(url, label(text));
      }
    }
    if (text) {
      heading = text;
    }
  }
  const unnamed = [...links].filter(([, text]) => text === UNNAMED).map(([url]) => url);
  return [...links].map(([url, text]) => ({
    label: text === UNNAMED && unnamed.length > 1 ? `Read story ${unnamed.indexOf(url) + 1}` : text,
    url,
  }));
}

/** "Read Camp Oakwood by X here:" -> "Camp Oakwood by X"; generic wording -> "Read the story". */
function label(text) {
  const name = text
    .replace(/\(note:.*$/i, '')
    .replace(/^(you can )?(read|watch)\b:?\s*/i, '')
    .replace(/\s*(here)?\s*[:!-]*\s*$/i, '')
    .replace(/^(the )?(incredible )?story by\s+/i, 'Story by ')
    .trim();
  if (/^watch/i.test(text)) {
    return `Watch ${name}`;
  }
  const generic = !name || /^(along with |today's |the )?(the )?(full |original )?(story|stories)( link)?( from the episode)?$/i.test(name);
  return generic
    ? UNNAMED
    : name[0].toUpperCase() + name.slice(1);
}

async function describe(video) {
  const html = await (await request(`https://www.youtube.com/watch?v=${video.id}`)).text();
  const published = match(html, /"(?:publishDate|uploadDate)":"(\d{4}-\d\d-\d\d)/, `publish date for ${video.id}`);
  const description = JSON.parse(`"${match(html, /"shortDescription":"((?:[^"\\]|\\.)*)"/, `description for ${video.id}`)}"`);
  const title = video.rawTitle.replace(/\s*\|\s*Creep\s*(Cast|TV)\s*$/i, '').replace(/Pt\.(?=\d)/, 'Pt. ').trim();
  // Marble Hornets Pt. 3 is titled "Creep Cast", unlike the first two parts.
  const kind = /\|\s*Creep\s*TV|^Marble Hornets/i.test(video.rawTitle)
    ? 'tv'
    : EXTRA.test(title)
      ? 'extra'
      : 'story';
  return { id: video.id, title, kind, published, durationSeconds: video.durationSeconds, links: storyLinks(video.id, description) };
}

const full = process.argv.includes('--full');
const existing = JSON.parse(await readFile(OUT, 'utf8').catch(() => '[]'));
const known = new Map(existing.map((e) => [e.id, e]));

const videos = await listVideos();
if (videos.length === 0 || videos.length < existing.length * 0.9) {
  throw new Error(`Only found ${videos.length} videos (had ${existing.length}); leaving episodes.json alone.`);
}

const queue = videos.filter((v) => full || !known.has(v.id));
let fetched = 0;
try {
  for (const video of queue) {
    known.set(video.id, await describe(video));
    fetched++;
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  }
} catch (error) {
  if (!(error instanceof RateLimitError)) {
    throw error;
  }
  console.warn(`${error.message}. Skipped ${queue.length - fetched} videos; try again later.`);
  process.exitCode = 1;
}

// Episodes that vanish from YouTube stay in the file so existing logs still resolve.
const episodes = [...known.values()].sort((a, b) => b.published.localeCompare(a.published) || a.id.localeCompare(b.id));
await writeFile(OUT, `${JSON.stringify(episodes, null, 2)}\n`);
console.log(`${episodes.length} episodes (${fetched} fetched)`);
