import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { WorkItem } from '../data/portfolio';

interface MediaPreviewProps {
  work: WorkItem;
  allowInlinePlayback?: boolean;
  zoomOnHover?: boolean;
  hoverActionLabel?: string;
}

export function MediaPreview({
  work,
  allowInlinePlayback = true,
  zoomOnHover = false,
  hoverActionLabel
}: MediaPreviewProps) {
  const [isPlayingInline, setIsPlayingInline] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setIsPlayingInline(false);
    setVideoFailed(false);
  }, [work.id]);

  useEffect(() => {
    if (isPlayingInline || videoFailed) return;
    const el = containerRef.current;
    const video = videoRef.current;
    if (!el || !video || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isPlayingInline, videoFailed, work.videoSrc]);

  if (isPlayingInline && allowInlinePlayback) {
    if (work.youtubeId) {
      return (
        <div className="relative aspect-video w-full overflow-hidden bg-[#141415]">
          <iframe
            src={`https://www.youtube.com/embed/${work.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={`${work.title} プレイ動画`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      );
    }

    return (
      <div className="relative aspect-video w-full overflow-hidden bg-[#141415]">
        {videoFailed ? (
          <img
            src={work.posterSrc}
            alt={work.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <video
            src={work.videoSrc}
            poster={work.posterSrc}
            controls
            autoPlay
            playsInline
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-contain bg-[#141415]"
          />
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative aspect-video w-full overflow-hidden bg-[#141415]">
      {videoFailed ? (
        <img
          src={work.posterSrc}
          alt={work.title}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${
            zoomOnHover ? 'transition-transform duration-300 ease-out group-hover:scale-[1.015]' : ''
          }`}
        />
      ) : (
        <video
          ref={videoRef}
          key={work.videoSrc}
          src={work.videoSrc}
          poster={work.posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          className={`h-full w-full object-cover ${
            zoomOnHover ? 'transition-transform duration-300 ease-out group-hover:scale-[1.015]' : ''
          }`}
        />
      )}

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#745350]/75 via-[#745350]/15 to-transparent"
        aria-hidden="true"
      />

      {hoverActionLabel && (
        <div
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#67323B]/30 opacity-0 transition-opacity duration-180 ease-out group-hover:opacity-100"
          aria-hidden="true"
        >
          <span className="inline-flex translate-y-1.5 items-center gap-2 border border-[#F2CE79] bg-[#C8625C] px-4 py-2 text-xs font-semibold text-[#FFFEEE] shadow-[4px_4px_0_#67323B] transition-transform duration-180 ease-out group-hover:translate-y-0">
            <span>{hoverActionLabel}</span>
            <span className="font-mono-spec text-[#F2CE79]">↗</span>
          </span>
        </div>
      )}

      {allowInlinePlayback && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsPlayingInline(true);
          }}
          title="この場で動画を再生"
          aria-label={`${work.title} の動画を再生`}
          className="group/play absolute right-3 bottom-3 z-20 flex h-9 w-9 items-center justify-center border border-[#F2CE79]/70 bg-[#745350]/95 text-[#FFFEEE] transition-tactile hover:-translate-y-0.5 hover:border-[#FFFEEE] hover:bg-[#C8625C] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE79]"
        >
          <Play className="h-3.5 w-3.5 fill-current transition-transform duration-150 group-hover/play:scale-110" />
        </button>
      )}
    </div>
  );
}
