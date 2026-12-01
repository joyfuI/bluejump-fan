import fetchJson from '@/utils/fetchJson';

export type GetLiveStreamResponse = {
  result: string; // "1"
  view_url: string; // "https://live-mobileweb-kr-cdn-z02.sooplive.com/live-stm-05/auth_master_playlist.m3u8"
  stream_status: string; // "complete"
};

const getLiveStream = (broadNo: number, signal?: AbortSignal) =>
  fetchJson<GetLiveStreamResponse>(`/api/live-stream/${broadNo}`, {
    cache: 'no-store',
    credentials: 'omit',
    signal,
  });

export default getLiveStream;
