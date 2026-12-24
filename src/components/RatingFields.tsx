import { Box, Button, Rating, Typography } from '@mui/material';
import type { Ratings } from '../types';

export const RATING_FIELDS: { key: keyof Ratings; label: string; hint: string }[] = [
  { key: 'overall', label: 'Overall Rating', hint: 'The episode as a whole' },
  { key: 'story', label: 'Story Rating', hint: 'The story itself' },
  { key: 'reading', label: 'Reading Rating', hint: "The hosts' reading and reactions" },
];

interface Props {
  value: Ratings;
  onChange: (value: Ratings) => void;
}

export default function RatingFields({ value, onChange }: Props) {
  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      {RATING_FIELDS.map(({ key, label, hint }) => (
        <Box
          key={key}
          role="group"
          aria-label={label}
          sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2 }}
        >
          <Box sx={{ width: 230 }}>
            <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
            <Typography variant="body2" color="textSecondary">
              {hint}
            </Typography>
          </Box>
          <Rating
            name={`rating-${key}`}
            size="large"
            precision={0.5}
            value={value[key]}
            onChange={(_, rating) => onChange({ ...value, [key]: rating })}
          />
          {value[key] !== null && (
            <Button size="small" color="inherit" aria-label={`Clear ${label}`} onClick={() => onChange({ ...value, [key]: null })}>
              Clear
            </Button>
          )}
        </Box>
      ))}
    </Box>
  );
}
