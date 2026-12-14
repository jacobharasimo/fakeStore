import { getCategories } from '@/lib/catalog';

export const GET = async () => {
  try {
    return Response.json(await getCategories());
  } catch {
    return Response.json({ error: 'Failed to load categories' }, { status: 502 });
  }
};
