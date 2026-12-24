import { useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { AppBar, Box, Button, Container, Snackbar, Tab, Tabs, Toolbar, Typography } from '@mui/material';
import EpisodeDialog from './components/EpisodeDialog';
import { EPISODE_BY_ID } from './lib/episodes';
import { restoreLog, useLogs } from './lib/logs';
import EpisodesPage from './pages/EpisodesPage';
import LogPage from './pages/LogPage';
import type { LogEntry } from './types';

export default function App() {
  const logs = useLogs();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const [message, setMessage] = useState<{ text: string; deleted?: LogEntry } | null>(null);

  const logsByEpisode = useMemo(() => Map.groupBy(logs, (log) => log.episodeId), [logs]);
  const episode = EPISODE_BY_ID.get(params.get('episode') ?? '');

  const openEpisode = (id: string) => setParams({ episode: id });
  const closeEpisode = () => setParams({}, { replace: true });

  // Rendered inside the dialog while it's open, because the dialog makes the rest of the page inert.
  const snackbar = (
    <Snackbar
      open={message !== null}
      autoHideDuration={6000}
      onClose={(_, reason) => {
        if (reason !== 'clickaway') {
          setMessage(null);
        }
      }}
      message={message?.text}
      action={
        message?.deleted && (
          <Button
            size="small"
            color="inherit"
            onClick={() => {
              restoreLog(message.deleted!);
              setMessage(null);
            }}
          >
            Undo
          </Button>
        )
      }
    />
  );

  return (
    <>
      <AppBar position="sticky" elevation={0} color="default" sx={{ bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg" disableGutters>
          <Toolbar sx={{ gap: { xs: 2, sm: 4 } }}>
            <Typography variant="h1" noWrap sx={{ flexShrink: 0, fontSize: { xs: '1.2rem', sm: '1.5rem' } }}>
              CreepCast Log
            </Typography>
            <Tabs value={pathname === '/log' ? '/log' : '/'} sx={{ alignSelf: 'stretch', '& .MuiTab-root': { minHeight: '100%' }, '& .MuiTabs-list': { height: '100%' } }}>
              <Tab component={Link} to="/" value="/" label="Episodes" />
              <Tab component={Link} to="/log" value="/log" label="My log" />
            </Tabs>
          </Toolbar>
        </Container>
      </AppBar>

      <Container component="main" maxWidth="lg" sx={{ py: 3 }}>
        <Routes>
          <Route path="/" element={<EpisodesPage logsByEpisode={logsByEpisode} onOpen={openEpisode} />} />
          <Route path="/log" element={<LogPage logs={logs} onOpen={openEpisode} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Box component="footer" sx={{ mt: 6, color: 'text.secondary', typography: 'body2' }}>
          Your log is saved in this browser only. This is a fan project, not affiliated with CreepCast.
        </Box>
      </Container>

      {episode && (
        <EpisodeDialog
          key={episode.id}
          episode={episode}
          logs={logsByEpisode.get(episode.id) ?? []}
          onClose={closeEpisode}
          onSaved={(text) => setMessage({ text })}
          onDeleted={(deleted) => setMessage({ text: 'Log deleted', deleted })}
        >
          {snackbar}
        </EpisodeDialog>
      )}

      {!episode && snackbar}
    </>
  );
}
