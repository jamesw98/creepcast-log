import { useDeferredValue, useMemo, useState } from 'react';
import { Box, MenuItem, TextField, Typography } from '@mui/material';
import EpisodeCard from '../components/EpisodeCard';
import { EPISODES } from '../lib/episodes';
import { currentRatings } from '../lib/logs';
import type { Episode, EpisodeKind, LogEntry, Ratings } from '../types';

const KINDS: Record<EpisodeKind | 'all', string> = { all: 'Everything', story: 'Stories', tv: 'Creep TV', extra: 'Extras' };
const STATUSES = { all: 'All', unlogged: 'Not logged', logged: 'Logged' };
const SORTS = {
  newest: 'Newest',
  oldest: 'Oldest',
  shortest: 'Shortest',
  longest: 'Longest',
  overall: 'Overall Rating',
  story: 'Story Rating',
  reading: 'Reading Rating',
};
type Sort = keyof typeof SORTS;

const normalize = (text: string) => text.toLowerCase().replace(/[‘’']/g, '');
const SEARCH_TEXT = new Map(EPISODES.map((e) => [e.id, normalize([e.title, ...e.links.map((l) => l.label)].join(' '))]));

function sortEpisodes(episodes: Episode[], sort: Sort, logs: Map<string, LogEntry[]>) {
  switch (sort) {
    case 'newest':
      return episodes;
    case 'oldest':
      return episodes.toReversed();
    case 'shortest':
      return episodes.toSorted((a, b) => a.durationSeconds - b.durationSeconds);
    case 'longest':
      return episodes.toSorted((a, b) => b.durationSeconds - a.durationSeconds);
    default: {
      const score = (e: Episode) => currentRatings(logs.get(e.id) ?? [])[sort satisfies keyof Ratings] ?? -1;
      return episodes.toSorted((a, b) => score(b) - score(a));
    }
  }
}

function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Record<T, string>; onChange: (value: T) => void }) {
  return (
    <TextField select size="small" label={label} value={value} onChange={(event) => onChange(event.target.value as T)}>
      {Object.entries<string>(options).map(([key, text]) => (
        <MenuItem key={key} value={key}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  );
}

interface Props {
  logsByEpisode: Map<string, LogEntry[]>;
  onOpen: (id: string) => void;
}

export default function EpisodesPage({ logsByEpisode, onOpen }: Props) {
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<EpisodeKind | 'all'>('all');
  const [status, setStatus] = useState<keyof typeof STATUSES>('all');
  const [sort, setSort] = useState<Sort>('newest');
  const query = useDeferredValue(normalize(search.trim()));

  const episodes = useMemo(() => {
    const matches = EPISODES.filter(
      (e) =>
        (kind === 'all' || e.kind === kind) &&
        (status === 'all' || logsByEpisode.has(e.id) === (status === 'logged')) &&
        SEARCH_TEXT.get(e.id)!.includes(query),
    );
    return sortEpisodes(matches, sort, logsByEpisode);
  }, [kind, status, sort, query, logsByEpisode]);

  return (
    <>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr 1fr', md: '1fr 150px 150px 180px' }, mb: 2 }}>
        <TextField
          type="search"
          size="small"
          label="Search titles and stories"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}
        />
        <Select label="Type" value={kind} options={KINDS} onChange={setKind} />
        <Select label="Status" value={status} options={STATUSES} onChange={setStatus} />
        <Box sx={{ display: 'grid', gridColumn: { xs: '1 / -1', md: 'auto' } }}>
          <Select label="Sort by" value={sort} options={SORTS} onChange={setSort} />
        </Box>
      </Box>
      <Typography variant="body2" color="textSecondary" role="status" sx={{ mb: 2 }}>
        {episodes.length === 0
          ? 'No episodes match. Try a different search or filter.'
          : `${episodes.length} ${episodes.length === 1 ? 'episode' : 'episodes'}`}
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))' }}>
        {episodes.map((e) => (
          <EpisodeCard key={e.id} episode={e} logs={logsByEpisode.get(e.id)} onOpen={onOpen} />
        ))}
      </Box>
    </>
  );
}
