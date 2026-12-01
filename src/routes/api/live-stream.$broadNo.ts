import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/live-stream/$broadNo')({
  server: {
    handlers: {
      GET: async ({ request, params: { broadNo } }) => {
        const query = new URLSearchParams({
          return_type: 'lg_cdn_mobile_web',
          broad_key: `${broadNo}-common-master-hls`,
        });
        const res = await fetch(
          `https://livestream-manager.sooplive.com/broad_stream_assign.html?${query}`,
          { signal: request.signal },
        );

        return new Response(res.body, {
          status: res.status,
          headers: {
            'Content-Type':
              res.headers.get('Content-Type') ?? 'application/json',
            'Cache-Control': 'no-store',
          },
        });
      },
    },
  },
});
