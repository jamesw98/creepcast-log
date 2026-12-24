import { memo } from 'react';
import { Box, Card, CardActionArea, Typography } from '@mui/material';
import { thumbnail } from '../lib/episodes';
import { formatDate, formatDuration } from '../lib/format';
import { currentRatings } from '../lib/logs';
import { CARD, STAMP } from '../theme';
import type { Episode, LogEntry } from '../types';
import RatingSummary from './RatingSummary';

interface Props {
  episode: Episode;
  logs?: LogEntry[];
  onOpen: (id: string) => void;
}

function EpisodeCard({ episode, logs, onOpen }: Props) {
  return (
    <Card elevation={0} sx={{ height: '100%' }}>
      <CardActionArea onClick={() => onOpen(episode.id)} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <Box
          component="img"
          src={thumbnail(episode.id)}
          alt=""
          loading="lazy"
          sx={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block', bgcolor: 'background.default' }}
        />
        <Box sx={{ p: 1.5, flexGrow: 1 }}>
          <Typography variant="h3" component="h2" sx={{ overflowWrap: 'anywhere' }}>
            {episode.title}
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
            {formatDate(episode.published)}, {formatDuration(episode.durationSeconds)}
          </Typography>
        </Box>
        {logs && (
          <Box sx={{ bgcolor: CARD.paper, color: CARD.ink, px: 1.5, py: 1 }}>
            <Box sx={{ fontFamily: STAMP, fontWeight: 700, color: CARD.stamp, fontSize: '0.9rem' }}>
              {formatDate(logs[0].date)}
              {logs.length > 1 && ` (${logs.length} listens)`}
            </Box>
            <RatingSummary ratings={currentRatings(logs)} starColor={CARD.stamp} />
          </Box>
        )}
      </CardActionArea>
    </Card>
  );
}

export default memo(EpisodeCard);
