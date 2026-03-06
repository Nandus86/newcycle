"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FilterX, Image as ImageIcon, Film, FileText } from "lucide-react";

interface MediaToolbarProps {
  titleFilter: string;
  typeFilter: string;
  onTitleChange: (value: string) => void;
  onTypeChange: (value: string) => void;
  onClearFilters: () => void;
  onUploadClick: () => void;
  hasActiveFilters: boolean;
}

export function MediaToolbar({
  titleFilter,
  typeFilter,
  onTitleChange,
  onTypeChange,
  onClearFilters,
  onUploadClick,
  hasActiveFilters,
}: MediaToolbarProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Buscar por título..."
          value={titleFilter}
          onChange={(e) => onTitleChange(e.target.value)}
          className="w-full lg:w-[300px]"
          aria-label="Buscar mídias por título"
        />

        <Select value={typeFilter} onValueChange={onTypeChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Tipo de mídia" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="IMAGE">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Imagens
              </div>
            </SelectItem>
            <SelectItem value="VIDEO">
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4" />
                Vídeos
              </div>
            </SelectItem>
            <SelectItem value="DOCUMENT">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Documentos
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            variant="destructive"
            size="sm"
            onClick={onClearFilters}
            className="px-2"
            aria-label="Limpar todos os filtros"
          >
            <FilterX className="mr-1 size-5" />
          </Button>
        )}
      </div>
      <Button onClick={onUploadClick} size="sm" aria-label="Fazer upload">
        Upload
      </Button>
    </>
  );
}
