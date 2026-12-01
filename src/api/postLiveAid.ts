import fetchJson from '@/utils/fetchJson';

export type PostLiveAidResponse = {
  CHANNEL: {
    RESULT: number; // 1
    AID: string;
    AID_H: '';
    GDPR: boolean; // false
  };
};
export type PostLiveAidBody = { bid: string; bno: number };

const postLiveAid = (data: PostLiveAidBody, signal?: AbortSignal) =>
  fetchJson<PostLiveAidResponse>('/api/live-aid', {
    method: 'POST',
    body: new URLSearchParams({
      bid: data.bid,
      bno: data.bno.toString(),
      type: 'aid',
      player_type: 'html5',
      stream_type: 'common',
      quality: 'hd',
      mode: 'landing',
    }),
    cache: 'no-store',
    credentials: 'omit',
    signal,
  });

export default postLiveAid;
