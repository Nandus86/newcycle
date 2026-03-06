"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Minimize,
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipBack,
  SkipForward,
  Maximize,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  autoplay?: boolean;
  captions?: string;
  className?: string;
  preload?: HTMLVideoElement["preload"];
}

export function VideoPlayer({
  src,
  poster,
  autoplay = false,
  captions,
  className,
  preload,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Detect if user is on mobile device
  const [isMobile] = useState(() => {
    if (typeof window === "undefined") return false;

    const hasTouchScreen =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;

    const userAgent =
      typeof navigator !== "undefined" ? navigator.userAgent : "";
    const mobileRegex =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

    return hasTouchScreen && mobileRegex.test(userAgent);
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(autoplay);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(!autoplay);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [hasPlaybackError, setHasPlaybackError] = useState(false);
  const effectivePreload = preload ?? (autoplay ? "auto" : "metadata");

  useEffect(() => {
    setHasPlaybackError(false);
    setIsPlaying(false);
    setShowControls(false);
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.loop = autoplay;

    const handleEnded = () => {
      if (!video.loop) {
        setIsPlaying(false);
      }
    };

    video.addEventListener("ended", handleEnded);

    return () => {
      video.removeEventListener("ended", handleEnded);
    };
  }, [autoplay]);

  // Listen for fullscreen changes (ESC key, F11, etc.)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || hasPlaybackError) return;

    if (autoplay && !hasUserInteracted) {
      video.currentTime = 0;
      video.muted = false;
      setIsMuted(false);
      setHasUserInteracted(true);
      video.play();
      setIsPlaying(true);
      return;
    }

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video || hasPlaybackError) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);

    // Mark as interacted if user manually toggles mute during autoplay
    if (autoplay && !hasUserInteracted) {
      setHasUserInteracted(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video || hasPlaybackError) return;

    const newVolume = parseFloat(e.target.value);
    video.volume = newVolume;
    setVolume(newVolume);

    if (newVolume === 0) {
      setIsMuted(true);
      video.muted = true;
    } else if (isMuted) {
      setIsMuted(false);
      video.muted = false;
    }

    // Mark as interacted if user manually changes volume during autoplay
    if (autoplay && !hasUserInteracted) {
      setHasUserInteracted(true);
    }
  };

  const skip = (seconds: number) => {
    const video = videoRef.current;
    if (!video || hasPlaybackError) return;

    video.currentTime = Math.max(
      0,
      Math.min(video.duration, video.currentTime + seconds),
    );

    // Mark as interacted if user manually skips during autoplay
    if (autoplay && !hasUserInteracted) {
      setHasUserInteracted(true);
    }
  };

  const restart = () => {
    const video = videoRef.current;
    if (!video || hasPlaybackError) return;

    video.currentTime = 0;
    video.play();
    setIsPlaying(true);

    // Mark as interacted if user manually restarts during autoplay
    if (autoplay && !hasUserInteracted) {
      setHasUserInteracted(true);
    }
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
    // State will be updated by fullscreenchange listener
  };

  const controlsTimeoutRef = useRef<number | null>(null);

  const handleMouseMove = () => {
    if (hasPlaybackError) return;
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      window.clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        window.clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handlePreferenceChange = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    handlePreferenceChange();
    mediaQuery.addEventListener("change", handlePreferenceChange);

    return () => {
      mediaQuery.removeEventListener("change", handlePreferenceChange);
    };
  }, []);

  const handleAutoplay = React.useCallback(async () => {
    const video = videoRef.current;
    if (
      !video ||
      !autoplay ||
      hasUserInteracted ||
      isMobile ||
      prefersReducedMotion ||
      hasPlaybackError
    ) {
      return;
    }

    try {
      video.muted = true;
      await video.play();
      setIsPlaying(true);
    } catch {
      // Ignore autoplay rejection and wait for user interaction
    }
  }, [
    autoplay,
    hasUserInteracted,
    isMobile,
    prefersReducedMotion,
    hasPlaybackError,
  ]);

  useEffect(() => {
    handleAutoplay();
  }, [handleAutoplay]);

  useEffect(() => {
    if (!prefersReducedMotion || !autoplay) return;
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    setIsPlaying(false);
  }, [prefersReducedMotion, autoplay]);

  const blendedBackground = poster
    ? {
        backgroundImage: `url(${poster})`,
      }
    : undefined;

  return (
    <div
      ref={containerRef}
      className={cn(
        "group relative aspect-video w-full overflow-hidden bg-gradient-to-br from-zinc-950 via-black to-zinc-900",
        className,
      )}
      onMouseMove={handleMouseMove}
      onMouseLeave={() =>
        !hasPlaybackError && isPlaying && setShowControls(false)
      }
      role="region"
      aria-label="Player de vídeo"
    >
      {prefersReducedMotion && autoplay && (
        <span className="sr-only" aria-live="polite">
          Reprodução automática desativada devido à sua preferência por menos
          animações.
        </span>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 before:absolute before:inset-0 before:bg-gradient-to-br before:from-black/80 before:via-black/20 before:to-black/80"
      >
        <div
          className={cn(
            "absolute inset-0 h-full w-full scale-110 bg-cover bg-center blur-3xl brightness-[0.65]",
            poster ? "opacity-70" : "bg-zinc-900 opacity-40",
          )}
          style={blendedBackground}
        />
      </div>
      {isMuted && (
        <div
          className="absolute top-4 right-4 z-20 flex items-center gap-2 rounded-full bg-black/30 p-2 text-white"
          aria-label="Vídeo mutado"
          role="status"
          aria-live="polite"
        >
          <VolumeX size={16} aria-hidden="true" />
          <span className="text-[10px] leading-0">sem audio</span>
        </div>
      )}

      {!isFullscreen && !hasPlaybackError && (
        <div
          className={cn(
            "absolute top-1/2 left-1/2 flex h-full w-full -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-radial from-transparent to-black/20 transition-opacity duration-300",
            !isPlaying ||
              (isPlaying && autoplay && !hasUserInteracted) ||
              showControls
              ? "opacity-100"
              : "pointer-events-none opacity-0",
          )}
        >
          <button
            onClick={togglePlay}
            className="rounded-full border border-white bg-black/30 p-4 focus:ring-2 focus:ring-white focus:outline-none md:p-6"
            aria-label={
              isPlaying && !hasUserInteracted
                ? "Iniciar reprodução com áudio"
                : isPlaying
                  ? "Pausar vídeo"
                  : "Reproduzir vídeo"
            }
          >
            {isPlaying && !hasUserInteracted ? (
              <Play
                className="size-8 text-white lg:size-24"
                aria-hidden="true"
              />
            ) : isPlaying ? (
              <Pause
                className="size-8 text-white lg:size-24"
                aria-hidden="true"
              />
            ) : (
              <Play
                className="size-8 text-white lg:size-24"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      )}

      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="h-full w-full cursor-pointer object-contain"
        onClick={togglePlay}
        muted={isMuted}
        playsInline
        loop={autoplay}
        preload={effectivePreload}
        onError={() => setHasPlaybackError(true)}
        aria-label="Conteúdo do vídeo"
        aria-describedby="video-controls"
      >
        <track
          kind="captions"
          src={captions || undefined}
          srcLang="pt-BR"
          label="Português (Brasil)"
          default
        />
        <p>Seu navegador não suporta o elemento de vídeo.</p>
      </video>

      {hasPlaybackError ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 p-6 text-center text-white">
          <p className="text-sm font-medium">
            Não foi possível carregar este vídeo no momento. Por favor, tente
            novamente mais tarde ou entre em contato com nossa equipe.
          </p>
        </div>
      ) : (
        <div
          id="video-controls"
          className={cn(
            "absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/60 via-black/40 to-transparent p-6 transition-opacity duration-300",
            showControls ? "opacity-100" : "opacity-0",
          )}
          role="toolbar"
          aria-label="Controles do vídeo"
        >
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <button
                onClick={() => skip(-10)}
                className="hidden rounded-full p-1 transition-colors focus:ring-2 focus:ring-white focus:outline-none md:block"
                aria-label="Retroceder 10 segundos"
              >
                <SkipBack className="size-4 lg:size-6" aria-hidden="true" />
              </button>

              <button
                onClick={() => skip(10)}
                className="hidden rounded-full p-1 transition-colors focus:ring-2 focus:ring-white focus:outline-none md:block"
                aria-label="Avançar 10 segundos"
              >
                <SkipForward className="size-4 lg:size-6" aria-hidden="true" />
              </button>

              <button
                onClick={restart}
                className="rounded-full p-1 transition-colors focus:ring-2 focus:ring-white focus:outline-none"
                aria-label="Recomeçar vídeo"
              >
                <RotateCcw className="size-4 lg:size-6" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  className="rounded-full p-1 transition-colors focus:ring-2 focus:ring-white focus:outline-none"
                  aria-label={isMuted ? "Ativar som" : "Desativar som"}
                  aria-pressed={isMuted}
                >
                  {isMuted ? (
                    <VolumeX className="size-4 lg:size-6" aria-hidden="true" />
                  ) : (
                    <Volume2 className="size-4 lg:size-6" aria-hidden="true" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="hidden h-1 w-20 cursor-pointer appearance-none rounded-md bg-zinc-600 focus:ring-2 focus:ring-white focus:outline-none md:block"
                  aria-label="Controle de volume"
                  aria-valuenow={Math.round(volume * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuetext={`${Math.round(volume * 100)} por cento`}
                  style={{
                    background: `linear-gradient(to right, #fff 0%, #fff ${volume * 100}%, #52525c ${volume * 100}%, #52525c 100%)`,
                  }}
                />
              </div>

              <button
                onClick={toggleFullscreen}
                className="rounded-full p-1 transition-colors focus:ring-2 focus:ring-white focus:outline-none"
                aria-label={
                  isFullscreen ? "Sair da tela cheia" : "Entrar em tela cheia"
                }
              >
                {isFullscreen ? (
                  <Minimize className="size-4 lg:size-6" aria-hidden="true" />
                ) : (
                  <Maximize className="size-4 lg:size-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
