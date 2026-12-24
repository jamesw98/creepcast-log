import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, ButtonBase, Typography } from '@mui/material';
import { RATING_FIELDS } from '../components/RatingFields';
import RatingSummary from '../components/RatingSummary';
import { EPISODE_BY_ID } from '../lib/episodes';
import { formatDate, formatDuration } from '../lib/format';
import { CARD, STAMP } from '../theme';
import type { LogEntry } from '../types';

function summarize(logs: LogEntry[]) {
  const seconds = logs.reduce((total, log) => total + (EPISODE_BY_ID.get(log.episodeId)?.durationSeconds ?? 0), 0);
  const averages = RATING_FIELDS.map(({ key, label }) => {
    const values = logs.map((log) => log.ratings[key]).filter((value) => value !== null);
    const average = values.length > 0
      ? (values.reduce((total, value) => total + value, 0) / values.length).toFixed(1)
      : '–';
    return { label: `Average ${label}`, value: average };
  });
  return [
    { label: 'Episodes', value: String(new Set(logs.map((log) => log.episodeId)).size) },
    { label: 'Time listened', value: formatDuration(seconds) },
    ...averages,
  ];
}

interface Props {
  logs: LogEntry[];
  onOpen: (id: string) => void;
}

export default function LogPage({ logs, onOpen }: Props) {
  if (logs.length === 0) {
    return (
      <Box sx={{ py: 6 }}>
        <Typography variant="h2">Nothing logged yet</Typography>
        <Typography color="textSecondary" sx={{ mt: 1, mb: 2 }}>
          Pick an episode you've listened to and rate it.
        </Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Browse episodes
        </Button>
      </Box>
    );
  }

  return (
    <>
      <Box component="dl" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 5, rowGap: 2, m: 0, mb: 3 }}>
        {summarize(logs).map(({ label, value }) => (
          <Box key={label} sx={{ display: 'flex', flexDirection: 'column-reverse' }}>
            <Typography component="dt" variant="body2" color="textSecondary">
              {label}
            </Typography>
            <Typography component="dd" variant="h2" sx={{ m: 0 }}>
              {value}
            </Typography>
          </Box>
        ))}
      </Box>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, bgcolor: CARD.paper, color: CARD.ink, borderRadius: 1, overflow: 'hidden' }}>
        {logs.map((log) => (
          <Box component="li" key={log.id} sx={{ '&:not(:last-child)': { borderBottom: `1px solid ${CARD.rule}` } }}>
            <ButtonBase
              onClick={() => onOpen(log.episodeId)}
              sx={{
                width: '100%',
                textAlign: 'left',
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '130px 1fr 180px' },
                alignItems: 'start',
                columnGap: 2,
                rowGap: 0.5,
                px: 2,
                py: 1.5,
                '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.05)' },
                '&.Mui-focusVisible': { outline: `2px solid ${CARD.stamp}`, outlineOffset: -2 },
              }}
            >
              <Box sx={{ fontFamily: STAMP, fontWeight: 700, color: CARD.stamp, lineHeight: 1.5 }}>{formatDate(log.date)}</Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h3" component="span" sx={{ display: 'block', overflowWrap: 'anywhere' }}>
                  {EPISODE_BY_ID.get(log.episodeId)?.title ?? 'Unknown episode'}
                </Typography>
                {log.notes && (
                  <Typography variant="body2" sx={{ mt: 0.5, color: CARD.faint, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {log.notes}
                  </Typography>
                )}
              </Box>
              <RatingSummary ratings={log.ratings} starColor={CARD.stamp} />
            </ButtonBase>
          </Box>
        ))}
      </Box>
    </>
  );
}
