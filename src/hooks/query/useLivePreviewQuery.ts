import { skipToken, useQuery } from '@tanstack/react-query';

import getLiveStream from '@/api/getLiveStream';
import postLiveAid from '@/api/postLiveAid';

const useLivePreviewQuery = (userId?: string, broadNo?: number) => {
  return useQuery({
    queryKey: ['livePreview', userId, broadNo],
    queryFn:
      userId && broadNo
        ? async ({ signal }) => {
            const [player, stream] = await Promise.all([
              postLiveAid({ bid: userId, bno: broadNo }, signal),
              getLiveStream(broadNo, signal),
            ]);

            const aid = player.CHANNEL?.AID;
            if (!aid || String(stream.result) !== '1' || !stream.view_url) {
              throw new Error('재생 주소를 가져오지 못했습니다.');
            }

            const url = new URL(stream.view_url);
            url.searchParams.set('aid', aid);
            return url.href;
          }
        : skipToken,
    staleTime: Infinity,
    gcTime: 0,
  });
};

export default useLivePreviewQuery;
