import { useEffect, useRef, useState } from 'react';
import { Dumbbell, Maximize2, Play } from 'lucide-react';

interface ExerciseMediaProps {
  src?: string;
  alt: string;
  onExpand?: () => void;
  compact?: boolean;
  active?: boolean;
}

function isVideoUrl(src: string): boolean {
  return /\.(?:mp4|webm)(?:[?#]|$)/i.test(src);
}

export function ExerciseMedia({
  src,
  alt,
  onExpand,
  compact = false,
  active,
}: ExerciseMediaProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const showMedia = Boolean(src && src !== failedSrc);
  const isVideo = Boolean(src && isVideoUrl(src));
  const shouldPlayVideo = showMedia && isVideo && !compact && (active ?? Boolean(onExpand));

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!shouldPlayVideo) {
      video.pause();
      return;
    }
    void video.play().catch(() => {
      // The enlarged video still has native controls if autoplay is blocked.
    });
  }, [shouldPlayVideo, src]);

  if (compact) {
    return (
      <div className="flex h-20 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#B6D4EE] bg-[#F8FAFC]">
        {showMedia ? (
          isVideo ? (
            <div className="relative h-full w-full">
              <video
                src={src}
                aria-label={`Vídeo de ${alt}`}
                preload="metadata"
                muted
                playsInline
                onError={() => setFailedSrc(src ?? null)}
                className="h-full w-full bg-white object-contain"
              />
              <span className="pointer-events-none absolute right-1 bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#0F172A]/85 text-white">
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              </span>
            </div>
          ) : (
            <img
              src={src}
              alt={alt}
              loading="lazy"
              onError={() => setFailedSrc(src ?? null)}
              className="h-full w-full bg-white object-contain"
            />
          )
        ) : (
          <Dumbbell className="h-7 w-7 text-[#334155]" aria-hidden="true" />
        )}
      </div>
    );
  }

  const content = (
    <div className="flex w-full flex-col items-center gap-2">
      {showMedia ? (
        isVideo ? (
          <video
            ref={videoRef}
            src={src}
            aria-label={onExpand ? undefined : `Demonstração em vídeo de ${alt}`}
            aria-hidden={onExpand ? true : undefined}
            autoPlay={shouldPlayVideo}
            muted
            loop
            playsInline
            controls={!onExpand}
            preload="metadata"
            onError={() => setFailedSrc(src ?? null)}
            className={`block h-auto max-w-full rounded-2xl border border-[#B6D4EE] bg-white object-contain ${onExpand ? 'max-h-[320px]' : 'max-h-[60dvh]'}`}
          />
        ) : (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFailedSrc(src ?? null)}
            className={`block h-auto max-w-full rounded-2xl border border-[#B6D4EE] bg-white object-contain ${onExpand ? 'max-h-[320px]' : 'max-h-[60dvh]'}`}
          />
        )
      ) : (
        <div className="flex min-h-[160px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#B6D4EE] bg-[#F8FAFC] p-4 text-center text-[#334155]">
          <Dumbbell className="h-12 w-12" aria-hidden="true" />
          <span className="text-base font-semibold">
            Demonstração visual do exercício
          </span>
        </div>
      )}

      {onExpand && (
        <span className="inline-flex items-center gap-1.5 text-base font-medium text-[#334155]">
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
          {showMedia ? 'Toque para ampliar' : 'Ver detalhes'}
        </span>
      )}
    </div>
  );

  if (onExpand) {
    return (
      <button
        type="button"
        onClick={onExpand}
        aria-label={`${showMedia ? 'Ampliar demonstração' : 'Ver detalhes'} de ${alt}`}
        className="group flex min-h-[52px] w-full items-center justify-center rounded-2xl text-left transition-transform duration-150 active:scale-[0.985] focus-visible:outline-4 focus-visible:outline-offset-2 motion-reduce:transition-none"
      >
        {content}
      </button>
    );
  }

  return content;
}
