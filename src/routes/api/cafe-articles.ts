import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/cafe-articles')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const requestUrl = new URL(request.url);
        const cafeId = requestUrl.searchParams.get('cafeId');
        const menuId = requestUrl.searchParams.get('menuId');
        const page = requestUrl.searchParams.get('page') ?? '';
        const pageSize = requestUrl.searchParams.get('pageSize') ?? '';

        const query = new URLSearchParams({
          page,
          pageSize,
          sortBy: 'TIME',
          viewType: 'C',
        });
        const res = await fetch(
          `https://apis.naver.com/cafe-web/cafe-boardlist-api/v1/cafes/${cafeId}/menus/${menuId}/articles?${query}`,
          { signal: request.signal },
        );

        return new Response(res.body, {
          status: res.status,
          headers: {
            'Content-Type':
              res.headers.get('Content-Type') ?? 'application/json',
            'Cache-Control':
              'public, max-age=120, s-maxage=600, stale-while-revalidate=36000',
          },
        });
      },
    },
  },
});
