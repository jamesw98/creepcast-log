export type EpisodeKind = 'story' | 'tv' | 'extra';

export interface Episode {
  /** YouTube video id. */
  id: string;
  title: string;
  kind: EpisodeKind;
  /** yyyy-MM-dd */
  published: string;
  durationSeconds: number;
  links: { label: string; url: string }[];
}

export interface Ratings {
  overall: number | null;
  story: number | null;
  reading: number | null;
}

export interface LogInput {
  episodeId: string;
  /** yyyy-MM-dd */
  date: string;
  ratings: Ratings;
  notes: string;
}

export interface LogEntry extends LogInput {
  id: string;
  createdAt: string;
}
