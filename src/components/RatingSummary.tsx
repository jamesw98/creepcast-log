import { Box, Rating } from '@mui/material';
import type { Ratings } from '../types';

/** Overall stars, with the story and reading scores as text underneath. */
export default function RatingSummary({ ratings, starColor }: { ratings: Ratings; starColor?: string }) {
  const details = [
    ratings.story !== null && `Story ${ratings.story}`,
    ratings.reading !== null && `Reading ${ratings.reading}`,
  ].filter(Boolean);

  return (
    <Box>
      {ratings.overall !== null && (
        <Rating
          readOnly
          size="small"
          precision={0.5}
          value={ratings.overall}
          sx={{ display: 'flex', ...(starColor && { '& .MuiRating-iconFilled': { color: starColor }, '& .MuiRating-iconEmpty': { color: starColor, opacity: 0.6 } }) }}
        />
      )}
      {details.length > 0 && <Box sx={{ typography: 'body2' }}>{details.join(', ')}</Box>}
    </Box>
  );
}
