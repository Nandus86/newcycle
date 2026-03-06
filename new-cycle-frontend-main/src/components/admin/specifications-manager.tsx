"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, PackageSearch, ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Specification {
  key: string;
  value: string;
  order?: number | null;
}

interface SpecificationsManagerProps
  extends Omit<React.ComponentProps<"div">, "onChange"> {
  specifications: Specification[];
  onChange: (specifications: Specification[]) => void;
  disabled?: boolean;
}

export function SpecificationsManager({
  specifications,
  onChange,
  disabled = false,
  className,
  ...props
}: SpecificationsManagerProps) {
  const normalizeOrder = React.useCallback(
    (items: Specification[]) =>
      items.map((spec, index) => ({ ...spec, order: index })),
    [],
  );

  const handleAdd = () => {
    const updated = [
      ...specifications,
      { key: "", value: "", order: specifications.length },
    ];
    onChange(normalizeOrder(updated));
  };

  const handleRemove = (index: number) => {
    const updated = specifications.filter((_, i) => i !== index);
    onChange(normalizeOrder(updated));
  };

  const handleChange = (
    index: number,
    field: "key" | "value",
    value: string,
  ) => {
    const updated = specifications.map((spec, i) => {
      if (i === index) {
        return { ...spec, [field]: value };
      }
      return spec;
    });
    onChange(normalizeOrder(updated));
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= specifications.length) {
      return;
    }

    const updated = [...specifications];
    const [movedItem] = updated.splice(index, 1);
    updated.splice(newIndex, 0, movedItem);
    onChange(normalizeOrder(updated));
  };

  const isInvalid = props["aria-invalid"] === "true";

  return (
    <div className={cn("space-y-4", className)} {...props}>
      {specifications.length > 0 ? (
        <div
          className={cn(
            "border-input bg-accent/5 rounded-lg border p-3 transition-colors sm:p-4",
            isInvalid &&
              "ring-destructive/20 dark:ring-destructive/40 border-destructive ring-[3px]",
          )}
        >
          {/* Header - Desktop only */}
          <div className="mb-3 hidden items-center gap-3 sm:flex">
            {!disabled && <div className="w-8" aria-hidden />}
            <div className="flex-1">
              <Label className="text-xs font-medium">Chave</Label>
            </div>
            <div className="flex-1">
              <Label className="text-xs font-medium">Valor</Label>
            </div>
            {!disabled && <div className="w-10" />}
          </div>

          {/* Lista de especificações */}
          <div className="space-y-3">
            {specifications.map((spec, index) => (
              <div
                key={index}
                className="bg-background flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:gap-4 sm:border-0 sm:bg-transparent sm:p-0"
              >
                <div className="text-muted-foreground flex items-center justify-between text-xs font-semibold uppercase sm:hidden">
                  <span>#{index + 1}</span>
                </div>
                {!disabled && (
                  <div className="flex flex-row-reverse items-center justify-start gap-1 sm:flex-col sm:items-center sm:justify-center">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground h-6 w-6 p-0"
                      onClick={() => handleMove(index, "up")}
                      disabled={index === 0}
                      title="Mover para cima"
                      aria-label={`Mover especificação ${index + 1} para cima`}
                    >
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground h-6 w-6 p-0"
                      onClick={() => handleMove(index, "down")}
                      disabled={index === specifications.length - 1}
                      title="Mover para baixo"
                      aria-label={`Mover especificação ${index + 1} para baixo`}
                    >
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                {/* Chave */}
                <div className="flex-1">
                  <Label
                    htmlFor={`spec-key-${index}`}
                    className="mb-1.5 block text-xs font-medium sm:hidden"
                  >
                    Chave
                  </Label>
                  <Input
                    id={`spec-key-${index}`}
                    placeholder="ex: Tamanho, Cor, Material..."
                    value={spec.key}
                    onChange={(e) => handleChange(index, "key", e.target.value)}
                    disabled={disabled}
                    aria-label={`Chave da especificação ${index + 1}`}
                  />
                </div>

                {/* Valor */}
                <div className="flex-1">
                  <Label
                    htmlFor={`spec-value-${index}`}
                    className="mb-1.5 block text-xs font-medium sm:hidden"
                  >
                    Valor
                  </Label>
                  <Input
                    id={`spec-value-${index}`}
                    placeholder="ex: M, G, GG..."
                    value={spec.value}
                    onChange={(e) =>
                      handleChange(index, "value", e.target.value)
                    }
                    disabled={disabled}
                    aria-label={`Valor da especificação ${index + 1}`}
                  />
                </div>

                {/* Remover */}
                {!disabled && (
                  <div className="flex items-center justify-end sm:self-center">
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => handleRemove(index)}
                      title="Remover especificação"
                      aria-label={`Remover especificação ${index + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Botão adicionar */}
          {!disabled && (
            <button
              type="button"
              onClick={handleAdd}
              className="hover:bg-accent/50 border-input mt-4 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed py-3 text-sm font-medium uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Adicionar especificação
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleAdd}
          disabled={disabled}
          className={cn(
            "bg-muted/30 hover:bg-muted/50 flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed py-12 transition-colors disabled:cursor-not-allowed disabled:opacity-50",
            isInvalid &&
              "ring-destructive/20 dark:ring-destructive/40 border-destructive ring-[3px]",
          )}
        >
          <PackageSearch className="text-muted-foreground mb-3 h-12 w-12" />
          <p className="text-muted-foreground mb-1 text-sm font-medium">
            Nenhuma especificação adicionada
          </p>
          {!disabled && (
            <div className="mt-3 flex items-center gap-2 text-sm font-medium">
              <Plus className="h-4 w-4" />
              Adicionar primeira especificação
            </div>
          )}
        </button>
      )}
    </div>
  );
}
