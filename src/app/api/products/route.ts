import { getProductsPage } from '@/lib/catalog';
import { parseProductsQuery } from '@/lib/parseProductsQuery';

export const GET = async (request: Request) => {
  const parsed = parseProductsQuery(new URL(request.url).searchParams);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  try {
    return Response.json(await getProductsPage(parsed.query));
  } catch {
    return Response.json({ error: 'Failed to load products' }, { status: 502 });
  }
};
