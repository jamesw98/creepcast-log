import { useState, type ReactNode } from 'react';
import {
  Alert, Box, Button, Dialog, DialogContent, DialogTitle, Divider, IconButton, Link, Stack, TextField, Typography, useMediaQuery, useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { youtubeUrl } from '../lib/episodes';
import { formatDate, formatDuration, today } from '../lib/format';
import { addLog, deleteLog, updateLog } from '../lib/logs';
import type { Episode, LogEntry, LogInput } from '../types';
import RatingFields from './RatingFields';
import RatingSummary from './RatingSummary';

interface Props {
  episode: Episode;
  logs: LogEntry[];
  onClose: () => void;
  onSaved: (message: string) => void;
  onDeleted: (log: LogEntry) => void;
  children?: ReactNode;
}

const blankLog = (episodeId: string): LogInput => ({
  episodeId,
  date: today(),
  ratings: { overall: null, story: null, reading: null },
  notes: '',
});

export default function EpisodeDialog({ episode, logs, onClose, onSaved, onDeleted, children }: Props) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [form, setForm] = useState<LogInput>(() => blankLog(episode.id));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const reset = () => {
    setEditingId(null);
    setForm(blankLog(episode.id));
    setError(false);
  };

  const attempt = (change: () => void) => {
    try {
      change();
      return true;
    } catch {
      setError(true);
      return false;
    }
  };

  const submit = () => {
    const input = { ...form, notes: form.notes.trim() };
    if (attempt(() => (editingId ? updateLog(editingId, input) : addLog(input)))) {
      onSaved(editingId ? 'Log updated' : 'Episode logged');
      reset();
    }
  };

  const edit = ({ id, episodeId, date, ratings, notes }: LogEntry) => {
    setEditingId(id);
    setForm({ episodeId, date, ratings, notes });
    setError(false);
  };

  const remove = (log: LogEntry) => {
    if (attempt(() => deleteLog(log.id))) {
      onDeleted(log);
      if (editingId === log.id) {
        reset();
      }
    }
  };

  return (
    <Dialog open onClose={onClose} fullScreen={fullScreen} fullWidth maxWidth="sm" aria-labelledby="episode-title">
      <DialogTitle component="div" sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, pb: 1 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography id="episode-title" variant="h2" sx={{ overflowWrap: 'anywhere' }}>
            {episode.title}
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
            {formatDate(episode.published)}, {formatDuration(episode.durationSeconds)}
          </Typography>
        </Box>
        <IconButton onClick={onClose} aria-label="Close" edge="end">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={0.75} sx={{ mb: 3, alignItems: 'flex-start' }}>
          {[{ label: 'Watch on YouTube', url: youtubeUrl(episode.id) }, ...episode.links].map(({ label, url }) => (
            <Link key={url} href={url} target="_blank" rel="noopener noreferrer" sx={{ overflowWrap: 'anywhere' }}>
              {label} <OpenInNewIcon sx={{ fontSize: '0.9em', verticalAlign: '-0.1em' }} />
            </Link>
          ))}
        </Stack>

        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <Typography variant="h3" component="h3" sx={{ mb: 1.5 }}>
            {editingId ? 'Edit log' : logs.length > 0 ? 'Log another listen' : 'Log this episode'}
          </Typography>
          <Stack spacing={2.5}>
            <RatingFields value={form.ratings} onChange={(ratings) => setForm({ ...form, ratings })} />
            <TextField
              label="Date listened"
              type="date"
              required
              size="small"
              value={form.date}
              onChange={(event) => setForm({ ...form, date: event.target.value })}
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today() } }}
              sx={{ alignSelf: 'flex-start' }}
            />
            <TextField
              label="Notes"
              multiline
              minRows={2}
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
            />
            {error && <Alert severity="error">Your browser couldn't save that. Its storage may be full or blocked.</Alert>}
            <Stack direction="row" spacing={1}>
              <Button type="submit" variant="contained">
                {editingId ? 'Save changes' : 'Log episode'}
              </Button>
              {editingId && <Button color="inherit" onClick={reset}>Cancel</Button>}
            </Stack>
          </Stack>
        </Box>

        {logs.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h3" component="h3" sx={{ mb: 1 }}>
              Your logs
            </Typography>
            <Stack divider={<Divider />}>
              {logs.map((log) => (
                <Box key={log.id} sx={{ py: 1.5, display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600 }}>{formatDate(log.date)}</Typography>
                    <RatingSummary ratings={log.ratings} />
                    {log.notes && (
                      <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                        {log.notes}
                      </Typography>
                    )}
                  </Box>
                  <Button size="small" color="inherit" onClick={() => edit(log)}>
                    Edit
                  </Button>
                  <Button size="small" color="error" onClick={() => remove(log)}>
                    Delete
                  </Button>
                </Box>
              ))}
            </Stack>
          </Box>
        )}
      </DialogContent>
      {children}
    </Dialog>
  );
}
