import { useMemo, useSyncExternalStore } from 'react';
import type { LogEntry, LogInput, Ratings } from '../types';

// Everything that knows logs live in localStorage is in this file.
const KEY = 'creepcast.logs';
const EMPTY: LogEntry[] = [];

let cachedRaw: string | null = null;
let cachedLogs: LogEntry[] = EMPTY;

/** Reads storage every time, so a second open tab never overwrites the first one's logs. */
function read(): LogEntry[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedLogs = raw ? parse(raw) : EMPTY;
  }
  return cachedLogs;
}

function parse(raw: string): LogEntry[] {
  try {
    const logs: unknown = JSON.parse(raw);
    if (Array.isArray(logs)) {
      return logs as LogEntry[];
    }
  } catch {
    // Handled below.
  }
  // Keep a copy, since the next save replaces the unreadable value.
  localStorage.setItem(`${KEY}.unreadable`, raw);
  return EMPTY;
}

const listeners = new Set<() => void>();

function write(logs: LogEntry[]) {
  localStorage.setItem(KEY, JSON.stringify(logs));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** These throw if the browser refuses to store the change. */
export function addLog(input: LogInput) {
  write([...read(), { ...input, id: Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join(''), createdAt: new Date().toISOString() }]);
}

export function updateLog(id: string, input: LogInput) {
  write(read().map((log) => (log.id === id ? { ...log, ...input } : log)));
}

export function deleteLog(id: string) {
  write(read().filter((log) => log.id !== id));
}

export function restoreLog(entry: LogEntry) {
  write([...read().filter((log) => log.id !== entry.id), entry]);
}

/** All logs, most recent listen first. */
export function useLogs() {
  const logs = useSyncExternalStore(subscribe, read);
  return useMemo(
    () => [...logs].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [logs],
  );
}

/** The newest value given for each rating, so a re-listen replaces only what it re-rated. */
export function currentRatings(logsNewestFirst: LogEntry[]): Ratings {
  const latest = (key: keyof Ratings) => logsNewestFirst.find((log) => log.ratings[key] !== null)?.ratings[key] ?? null;
  return { overall: latest('overall'), story: latest('story'), reading: latest('reading') };
}
