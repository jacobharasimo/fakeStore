import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import type { CategoryFilterProps } from './types';

const ALL = '__all__';

export const CategoryFilter = ({ categories, value, onChange }: CategoryFilterProps) => (
  <ToggleButtonGroup
    exclusive
    size="small"
    color="primary"
    aria-label="Filter by category"
    value={value ?? ALL}
    onChange={(_, next: string | null) => {
      if (next !== null) onChange(next === ALL ? undefined : next);
    }}
    sx={{ flexWrap: 'wrap' }}
  >
    <ToggleButton value={ALL}>All</ToggleButton>
    {categories.map((category) => (
      <ToggleButton key={category} value={category} sx={{ textTransform: 'capitalize' }}>
        {category}
      </ToggleButton>
    ))}
  </ToggleButtonGroup>
);
