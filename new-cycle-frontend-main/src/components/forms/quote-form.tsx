"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { QuoteItemsManager } from "@/components/admin/quote-items-manager";
import { createQuoteAction } from "@/app/actions/quotes/create-quote";
import { updateQuoteAction } from "@/app/actions/quotes/update-quote";
import { useServerAction } from "@/hooks/use-server-action";
import { listContactsAction } from "@/app/actions/contacts";
import type { Quote } from "@/types/quote";
import type { Contact } from "@/types/contact";
import type { CotationStatus } from "@/types/common";
import { formatPhone } from "@/lib/utils";

// Quote Status labels
const QUOTE_STATUS_LABELS: Record<CotationStatus, string> = {
  PENDING: "Pendente",
  SENT: "Enviada",
  RESPONDED: "Respondida",
  WON: "Ganha",
  LOST: "Perdida",
  SPAM: "Spam",
};

const quoteFormSchema = z.object({
  contactId: z.string().min(1, "Contato é obrigatório"),
  status: z.enum(["PENDING", "SENT", "RESPONDED", "WON", "LOST", "SPAM"]),
  notes: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().positive("Quantidade deve ser maior que zero"),
      }),
    )
    .min(1, "Adicione pelo menos um produto"),
});

type QuoteFormValues = z.infer<typeof quoteFormSchema>;

interface QuoteFormProps {
  initialData?: Quote;
  quoteId?: string;
  readOnly?: boolean;
}

export function QuoteForm({
  initialData,
  quoteId,
  readOnly = false,
}: QuoteFormProps) {
  const router = useRouter();

  const { execute: createQuote, isLoading: isCreating } = useServerAction(
    createQuoteAction,
    {
      onSuccess: () => {
        router.push("/admin/quotes");
        router.refresh();
      },
    },
  );

  const { execute: updateQuote, isLoading: isUpdating } = useServerAction(
    updateQuoteAction,
    {
      onSuccess: () => {
        router.push("/admin/quotes");
        router.refresh();
      },
    },
  );

  const isSubmitting = isCreating || isUpdating;

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: initialData
      ? {
          contactId: initialData.contact?.id || "",
          status: initialData.status,
          notes: initialData.notes || "",
          items:
            initialData.items?.map((item) => ({
              productId: item.product?.id || "",
              quantity: item.quantity,
            })) || [],
        }
      : {
          contactId: "",
          status: "PENDING",
          notes: "",
          items: [],
        },
  });

  // Search contacts function for SearchableSelect
  const handleContactSearch = React.useCallback(
    async (query: string): Promise<Contact[]> => {
      try {
        const response = await listContactsAction({
          name: query,
          take: 15,
        });

        if (response.success && response.data) {
          return response.data.contacts;
        }

        return [];
      } catch (error) {
        console.error("Error searching contacts:", error);
        return [];
      }
    },
    [],
  );

  const onSubmit = (data: QuoteFormValues) => {
    // Transform notes empty string to undefined
    const payload = {
      ...data,
      notes: data.notes && data.notes.trim() !== "" ? data.notes : undefined,
    };

    if (quoteId) {
      updateQuote({ id: quoteId, ...payload });
    } else {
      createQuote(payload);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex flex-wrap gap-4">
          {/* Contact Selector */}
          <FormField
            control={form.control}
            name="contactId"
            render={({ field }) => (
              <FormItem className="min-w-64 flex-1">
                <FormLabel>
                  Contato <span className="text-red-600">*</span>
                </FormLabel>
                <FormControl>
                  <SearchableSelect<Contact>
                    value={field.value}
                    onChange={field.onChange}
                    onSearch={handleContactSearch}
                    getOptionValue={(contact) => contact.id}
                    getOptionLabel={(contact) =>
                      `${contact.name} - ${formatPhone(contact.phone)}`
                    }
                    placeholder="Selecione um contato"
                    searchPlaceholder="Buscar contato..."
                    emptyMessage="Nenhum contato encontrado"
                    disabled={isSubmitting || readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Status Selector */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="min-w-64 flex-1">
                <FormLabel>
                  Status <span className="text-red-600">*</span>
                </FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isSubmitting || readOnly}
                >
                  <FormControl className="w-full">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(QUOTE_STATUS_LABELS).map(
                      ([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Items Manager */}
        <FormField
          control={form.control}
          name="items"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Produtos <span className="text-red-600">*</span>
              </FormLabel>
              <FormControl>
                <QuoteItemsManager
                  items={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting || readOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Adicione observações sobre esta cotação..."
                  rows={8}
                  {...field}
                  disabled={isSubmitting || readOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Action Buttons */}
        {!readOnly && (
          <div className="flex flex-wrap items-center justify-end gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {quoteId ? "Atualizar Cotação" : "Criar Cotação"}
            </Button>
          </div>
        )}
        {readOnly && (
          <div className="flex flex-wrap items-center justify-end gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Voltar
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}
