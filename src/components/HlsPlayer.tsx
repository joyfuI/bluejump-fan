import Hls from 'hls.js';
import { useEffect, useRef } from 'react';

export type HlsPlayerProps = { src?: string; poster?: string };

const HlsPlayer = ({ src, poster }: HlsPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) {
      return;
    }

    let hls: Hls | null = null;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari / iOS
      video.src = src;
      video.load();
    } else if (Hls.isSupported()) {
      // Chrome / Edge / Firefox
      hls = new Hls({ enableWorker: true });
      hls.loadSource(src);
      hls.attachMedia(video);
    }

    return () => {
      if (hls) {
        hls.destroy();
        hls = null;
      }
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [src]);

  return (
    <video
      autoPlay
      className="w-full aspect-video bg-black"
      controls
      muted
      playsInline
      poster={poster}
      preload="metadata"
      ref={videoRef}
    />
  );
};

export default HlsPlayer;
