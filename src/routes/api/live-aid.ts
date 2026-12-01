import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/live-aid')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData();
        const bid = form.get('bid')?.toString() ?? '';
        const bno = form.get('bno')?.toString() ?? '';

        const res = await fetch(
          'https://live.sooplive.com/afreeca/player_live_api.php',
          {
            method: 'POST',
            body: new URLSearchParams({
              bid,
              bno,
              type: 'aid',
              player_type: 'html5',
              stream_type: 'common',
              quality: 'hd',
              mode: 'landing',
            }),
            signal: request.signal,
          },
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
