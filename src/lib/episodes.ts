import data from '../data/episodes.json';
import type { Episode } from '../types';

/** Newest first. */
export const EPISODES = data as Episode[];

export const EPISODE_BY_ID = new Map(EPISODES.map((e) => [e.id, e]));

export const thumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
