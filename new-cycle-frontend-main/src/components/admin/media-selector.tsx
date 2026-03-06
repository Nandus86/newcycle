"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  File,
  Search,
  Image as ImageIcon,
  Film,
  FileText,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatFileSize, getMimeTypesForMediaTypes } from "@/lib/media/utils";
import { useMediaUpload } from "@/hooks/use-media-upload";
import { listMediaAction } from "@/app/actions/medias";
import { useDebounce } from "@/hooks/use-debounce";
import { useServerAction } from "@/hooks/use-server-action";
import { MediaCard } from "./media-card";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE, type Media } from "@/types/media";
import type { MediaType } from "@/types/common";

interface MediaSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (medias: Media[]) => void;
  mode?: "single" | "multiple";
  accept?: string;
  acceptedTypes?: MediaType[];
}

export function MediaSelector({
  open,
  onOpenChange,
  onSelect,
  mode = "single",
  accept,
  acceptedTypes,
}: MediaSelectorProps) {
  const [activeTab, setActiveTab] = React.useState<"upload" | "library">(
    "library",
  );

  // Upload tab state
  const { uploadFiles, uploading, uploadingFiles, progress } = useMediaUpload();
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);

  // Library tab state
  const [medias, setMedias] = React.useState<Media[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<string>("all");
  const [selectedMedias, setSelectedMedias] = React.useState<Media[]>([]);
  const [page, setPage] = React.useState(1);
  const [totalItems, setTotalItems] = React.useState(0);

  const debouncedSearch = useDebounce(searchQuery, 500);
  const ITEMS_PER_PAGE = 9;

  // Use server action hook for API calls
  const { execute: fetchMedias, isLoading: isLoadingLibrary } =
    useServerAction(listMediaAction);

  // Filter available types based on acceptedTypes prop
  const availableTypes = React.useMemo(() => {
    if (!acceptedTypes || acceptedTypes.length === 0) {
      return ["IMAGE", "VIDEO", "DOCUMENT"] as MediaType[];
    }
    return acceptedTypes;
  }, [acceptedTypes]);

  // Get accepted MIME types based on acceptedTypes
  const acceptedMimeTypes = React.useMemo(() => {
    if (!acceptedTypes || acceptedTypes.length === 0) {
      return ALLOWED_MIME_TYPES;
    }
    return getMimeTypesForMediaTypes(acceptedTypes);
  }, [acceptedTypes]);

  // Fetch library medias
  const fetchLibraryMedias = React.useCallback(
    async (currentPage: number, loadMore = false) => {
      const params = {
        take: ITEMS_PER_PAGE,
        skip: (currentPage - 1) * ITEMS_PER_PAGE,
        ...(debouncedSearch && { title: debouncedSearch }),
        ...(typeFilter !== "all" && {
          type: typeFilter as MediaType,
        }),
      };

      const response = await fetchMedias(params);

      if (response?.success && response.data) {
        let newMedias = response.data.medias;

        // Filter by accepted types if specified
        if (acceptedTypes && acceptedTypes.length > 0) {
          newMedias = newMedias.filter((media) =>
            availableTypes.includes(media.type),
          );
        }

        const total = response.data.pagination.total;

        if (loadMore) {
          setMedias((prev) => [...prev, ...newMedias]);
        } else {
          setMedias(newMedias);
        }

        setTotalItems(total);
      }
    },
    [
      debouncedSearch,
      typeFilter,
      fetchMedias,
      ITEMS_PER_PAGE,
      acceptedTypes,
      availableTypes,
    ],
  );

  // Reset and fetch when search or filter changes
  React.useEffect(() => {
    setPage(1);
    setMedias([]);
    fetchLibraryMedias(1, false);
  }, [debouncedSearch, typeFilter, fetchLibraryMedias]);

  // Fetch on open
  React.useEffect(() => {
    if (open && activeTab === "library") {
      setPage(1);
      setMedias([]);
      fetchLibraryMedias(1, false);
    }
  }, [open, activeTab, fetchLibraryMedias]);

  // Upload dropzone
  const onDrop = React.useCallback(
    (acceptedFiles: File[]) => {
      if (!mode || mode === "single") {
        setSelectedFiles([acceptedFiles[0]]);
      } else {
        setSelectedFiles(acceptedFiles);
      }
    },
    [mode],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept
      ? accept.split(",").reduce(
          (acc, type) => {
            acc[type.trim()] = [];
            return acc;
          },
          {} as Record<string, string[]>,
        )
      : acceptedMimeTypes.reduce(
          (acc, type) => {
            acc[type] = [];
            return acc;
          },
          {} as Record<string, string[]>,
        ),
    maxSize: MAX_FILE_SIZE,
    multiple: mode === "multiple",
    disabled: uploading,
  });

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    try {
      const uploadedMedias = await uploadFiles(selectedFiles);

      if (uploadedMedias.length > 0) {
        onSelect(uploadedMedias);
        setSelectedFiles([]);
        onOpenChange(false);
      }
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const handleMediaSelect = (media: Media, selected: boolean) => {
    if (mode === "single") {
      setSelectedMedias(selected ? [media] : []);
    } else {
      if (selected) {
        setSelectedMedias((prev) => [...prev, media]);
      } else {
        setSelectedMedias((prev) => prev.filter((m) => m.id !== media.id));
      }
    }
  };

  const handleConfirmSelection = () => {
    if (selectedMedias.length > 0) {
      onSelect(selectedMedias);
      setSelectedMedias([]);
      onOpenChange(false);
    }
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchLibraryMedias(nextPage, true);
  };

  // Calculate if there are more items to load
  const hasMore = medias.length < totalItems;

  const handleClose = () => {
    if (!uploading) {
      setSelectedFiles([]);
      setSelectedMedias([]);
      setSearchQuery("");
      setTypeFilter("all");
      setPage(1);
      onOpenChange(false);
    }
  };

  const isSingleMode = mode === "single";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] max-w-4xl">
        <DialogHeader>
          <DialogTitle>Selecionar Mídia</DialogTitle>
          <DialogDescription>
            Faça upload de novos arquivos ou escolha da biblioteca
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "upload" | "library")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="library">Biblioteca</TabsTrigger>
            <TabsTrigger value="upload">Fazer Upload</TabsTrigger>
          </TabsList>

          {/* Tab: Library */}
          <TabsContent value="library" className="mt-4 space-y-4">
            {/* Filters */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  placeholder="Buscar por título..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  {availableTypes.includes("IMAGE") && (
                    <SelectItem value="IMAGE">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4" />
                        Imagens
                      </div>
                    </SelectItem>
                  )}
                  {availableTypes.includes("VIDEO") && (
                    <SelectItem value="VIDEO">
                      <div className="flex items-center gap-2">
                        <Film className="h-4 w-4" />
                        Vídeos
                      </div>
                    </SelectItem>
                  )}
                  {availableTypes.includes("DOCUMENT") && (
                    <SelectItem value="DOCUMENT">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Documentos
                      </div>
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Grid */}
            <ScrollArea className="h-[400px] pr-4">
              {isLoadingLibrary && page === 1 ? (
                <div className="flex h-[400px] items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
                </div>
              ) : medias.length === 0 ? (
                <div className="flex h-[400px] flex-col items-center justify-center text-center">
                  <ImageIcon className="mb-3 h-12 w-12 text-zinc-300" />
                  <p className="text-sm font-medium text-zinc-900">
                    Nenhuma mídia encontrada
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Tente ajustar os filtros ou faça upload de novos arquivos
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    {medias.map((media) => (
                      <MediaCard
                        key={media.id}
                        media={media}
                        selected={selectedMedias.some((m) => m.id === media.id)}
                        onSelect={handleMediaSelect}
                        mode={mode}
                      />
                    ))}
                  </div>

                  {hasMore && !isLoadingLibrary && (
                    <Button
                      variant="outline"
                      onClick={handleLoadMore}
                      className="w-full"
                    >
                      Carregar mais
                    </Button>
                  )}

                  {isLoadingLibrary && page > 1 && (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-sky-600" />
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* Selection footer */}
            {selectedMedias.length > 0 && (
              <div className="flex items-center justify-between rounded-lg border border-sky-200 bg-sky-50 p-3">
                <p className="text-sm font-medium text-sky-900">
                  {selectedMedias.length}{" "}
                  {selectedMedias.length === 1
                    ? "mídia selecionada"
                    : "mídias selecionadas"}
                </p>
                <Button onClick={handleConfirmSelection}>
                  Confirmar seleção
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Tab: Upload */}
          <TabsContent value="upload" className="mt-4 space-y-4">
            {/* Área de Drop */}
            {!uploading && selectedFiles.length === 0 && (
              <div
                {...getRootProps()}
                className={cn(
                  "cursor-pointer rounded-lg border-2 border-dashed p-12 transition-colors",
                  isDragActive
                    ? "border-sky-500 bg-sky-50"
                    : "border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50",
                )}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center text-center">
                  <Upload className="mb-3 h-12 w-12 text-zinc-400" />
                  {isDragActive ? (
                    <p className="text-sm font-medium text-sky-600">
                      Solte {isSingleMode ? "o arquivo" : "os arquivos"} aqui...
                    </p>
                  ) : (
                    <>
                      <p className="mb-2 text-sm font-medium text-zinc-900">
                        Arraste {isSingleMode ? "um arquivo" : "arquivos"} aqui
                        ou clique para selecionar
                      </p>
                      <p className="text-xs text-zinc-500">
                        Tamanho máximo: {formatFileSize(MAX_FILE_SIZE)}
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Arquivo selecionado - Modo único */}
            {isSingleMode && selectedFiles[0] && !uploading && (
              <div className="rounded-lg border border-zinc-200 bg-zinc-50/50 p-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-sky-100">
                    <File className="h-6 w-6 text-sky-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-900">
                      {selectedFiles[0].name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {formatFileSize(selectedFiles[0].size)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(0)}
                    className="h-8 w-8 shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Lista de arquivos - Modo múltiplo */}
            {!isSingleMode && selectedFiles.length > 0 && !uploading && (
              <ScrollArea className="h-64 rounded-md border p-4">
                <div className="space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-md bg-zinc-50 p-3"
                    >
                      <div className="flex-1 truncate">
                        <p className="truncate text-sm font-medium">
                          {file.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFile(index)}
                        className="h-8 w-8 shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}

            {/* Progresso do upload */}
            {uploading && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    Enviando {uploadingFiles.length}{" "}
                    {uploadingFiles.length === 1 ? "arquivo" : "arquivos"}...
                  </p>
                  <p className="text-sm text-zinc-500">
                    {Math.round(progress)}%
                  </p>
                </div>
                <Progress value={progress} className="h-2" />

                <ScrollArea className="h-48 rounded-md border p-3">
                  <div className="space-y-2">
                    {uploadingFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 rounded-md bg-zinc-50 p-2"
                      >
                        {file.status === "success" && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                        )}
                        {file.status === "error" && (
                          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
                        )}
                        {(file.status === "uploading" ||
                          file.status === "polling") && (
                          <Loader2 className="h-5 w-5 shrink-0 animate-spin text-sky-600" />
                        )}
                        {file.status === "pending" && (
                          <div className="h-5 w-5 shrink-0 rounded-full border-2 border-zinc-300" />
                        )}

                        <div className="flex-1 truncate">
                          <p className="truncate text-sm">{file.file.name}</p>
                          {file.error && (
                            <p className="text-xs text-red-600">{file.error}</p>
                          )}
                        </div>

                        <span className="text-xs text-zinc-500">
                          {file.progress}%
                        </span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}

            {/* Ações */}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={uploading}
              >
                Cancelar
              </Button>
              {selectedFiles.length > 0 && !uploading && (
                <Button onClick={handleUpload}>
                  {isSingleMode ? "Enviar arquivo" : "Enviar arquivos"}
                </Button>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
