import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  canGoPrevious: boolean;
  canGoNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  isLoading?: boolean;
  className?: string;
}

export function PaginationControls({
  currentPage,
  totalPages,
  canGoPrevious,
  canGoNext,
  onNext,
  onPrevious,
  isLoading = false,
  className,
}: PaginationControlsProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className={cn("flex items-center justify-center gap-4", className)}>
      <Button
        variant="secondary"
        size="icon"
        className="size-8 md:size-11"
        disabled={!canGoPrevious || isLoading}
        onClick={onPrevious}
        aria-label="Página anterior"
      >
        <ChevronLeft className="size-4" />
        <span className="sr-only">Página anterior</span>
      </Button>

      <Typography variant="span" className="text-sm text-zinc-600">
        Página {currentPage} de {totalPages}
      </Typography>

      <Button
        variant="secondary"
        size="icon"
        className="size-8 md:size-11"
        disabled={!canGoNext || isLoading}
        onClick={onNext}
        aria-label="Próxima página"
      >
        <ChevronRight className="size-4" />
        <span className="sr-only">Próxima página</span>
      </Button>
    </div>
  );
}
