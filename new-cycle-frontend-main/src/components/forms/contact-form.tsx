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
import { Input } from "@/components/ui/input";
import { InputMask } from "@/components/ui/input-mask";
import { Button } from "@/components/ui/button";
import { createContactAction } from "@/app/actions/contacts/create-contact";
import { updateContactAction } from "@/app/actions/contacts/update-contact";
import { useServerAction } from "@/hooks/use-server-action";
import type { Contact } from "@/types/contact";

const contactFormSchema = z.object({
  name: z
    .string()
    .min(1, "Nome é obrigatório")
    .max(255, "Nome deve ter no máximo 255 caracteres")
    .trim(),
  phone: z
    .string()
    .min(1, "Telefone é obrigatório")
    .max(50, "Telefone deve ter no máximo 50 caracteres")
    .trim(),
  email: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || val === "" || z.string().email().safeParse(val).success,
      { message: "Email inválido" },
    ),
  address: z
    .string()
    .trim()
    .max(255, "Endereço deve ter no máximo 255 caracteres")
    .optional(),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

interface ContactFormProps {
  initialData?: Contact;
  contactId?: string;
  readOnly?: boolean;
}

export function ContactForm({
  initialData,
  contactId,
  readOnly = false,
}: ContactFormProps) {
  const router = useRouter();

  const { execute: createContact, isLoading: isCreating } = useServerAction(
    createContactAction,
    {
      onSuccess: () => {
        router.push("/admin/contacts");
        router.refresh();
      },
    },
  );

  const { execute: updateContact, isLoading: isUpdating } = useServerAction(
    updateContactAction,
    {
      onSuccess: () => {
        router.push("/admin/contacts");
        router.refresh();
      },
    },
  );

  const isSubmitting = isCreating || isUpdating;

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          phone: initialData.phone,
          email: initialData.email || "",
          address: initialData.address || "",
        }
      : {
          name: "",
          phone: "",
          email: "",
          address: "",
        },
  });

  const onSubmit = (data: ContactFormValues) => {
    // Transform empty strings to undefined for optional fields
    const payload = {
      ...data,
      email: data.email && data.email.trim() !== "" ? data.email : undefined,
      address:
        data.address && data.address.trim() !== "" ? data.address : undefined,
    };

    if (contactId) {
      updateContact({ id: contactId, ...payload });
    } else {
      createContact(payload);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Nome completo <span className="text-red-600">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Digite o nome completo"
                  {...field}
                  disabled={isSubmitting || readOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-wrap gap-4">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem className="min-w-64 flex-1">
                <FormLabel>
                  Telefone <span className="text-red-600">*</span>
                </FormLabel>
                <FormControl>
                  <InputMask
                    maskType="phone"
                    placeholder="(00) 00000-0000"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isSubmitting || readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="min-w-64 flex-1">
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="email@exemplo.com"
                    {...field}
                    disabled={isSubmitting || readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Endereço</FormLabel>
              <FormControl>
                <Input
                  placeholder="Rua, número, bairro"
                  {...field}
                  disabled={isSubmitting || readOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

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
              {contactId ? "Atualizar Contato" : "Criar Contato"}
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
