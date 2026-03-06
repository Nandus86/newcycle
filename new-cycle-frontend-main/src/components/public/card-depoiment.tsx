import { getInitials } from "@/lib/utils";
import { Typography } from "../ui/typography";
import { VideoPlayer } from "../shared/video-player";

interface CardDepoimentProps {
  depoiment?: string;
  name: string;
  business: string;
  videoUrl?: string;
}

export function CardDepoiment({
  business,
  depoiment,
  name,
  videoUrl,
}: CardDepoimentProps) {
  return (
    <>
      <div className="absolute top-6 right-0 bottom-6 left-4 z-0 rounded-2xl border border-white/50 bg-white/25"></div>
      <div className="relative z-10 mx-4 flex h-full flex-col justify-between rounded-2xl bg-white p-8">
        {depoiment && (
          <Typography variant="p">&quot;{depoiment}&quot;</Typography>
        )}
        {videoUrl && (
          <VideoPlayer
            src={videoUrl}
            className="rounded-xl border-2 border-white bg-sky-950"
          />
        )}
        <div className="mt-8 flex items-center gap-2">
          <div
            className="flex size-12 items-center justify-center rounded-full bg-cyan-100 text-sm font-bold shadow-inner shadow-cyan-800/30"
            aria-label={`Avatar de ${name}`}
            role="img"
          >
            {getInitials(name)}
          </div>
          <div className="flex flex-col">
            <Typography variant="h3" className="[&]:text-sm">
              {name}
            </Typography>
            <Typography variant="span" className="[&]:text-xs">
              {business}
            </Typography>
          </div>
        </div>
      </div>
    </>
  );
}
