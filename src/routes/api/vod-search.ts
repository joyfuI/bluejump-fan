import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/vod-search')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const requestUrl = new URL(request.url);
        const keyword = requestUrl.searchParams.get('keyword') ?? '';
        const page = requestUrl.searchParams.get('page') ?? '';
        const limit = requestUrl.searchParams.get('limit') ?? '';
        const scope = requestUrl.searchParams.get('scope') ?? '';
        const term = requestUrl.searchParams.get('term') ?? '';

        const query = new URLSearchParams({
          l: 'DF',
          m: 'vodSearch',
          w: 'webk',
          isMobile: '0',
          szType: 'json',
          c: 'UTF-8',
          v: '5.0',
          szKeyword: keyword,
          nPageNo: page,
          nListCnt: limit,
          szOrder: 'reg_date',
          szSearchScope: scope,
          szContentAttr: 'all',
          nIncludeTranslationMatch: '0',
          szFileType: 'ALL',
          szTerm: term,
          tab: 'vod',
          location: 'total_search',
          isHashSearch: '0',
        });
        const res = await fetch(`https://sch.sooplive.com/api.php?${query}`);

        return new Response(res.body, {
          status: res.status,
          headers: {
            'Content-Type':
              res.headers.get('Content-Type') ?? 'application/json',
            'Cache-Control':
              'public, max-age=60, s-maxage=300, stale-while-revalidate=3600',
          },
        });
      },
    },
  },
});
