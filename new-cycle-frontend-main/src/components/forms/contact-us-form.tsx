"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { createPublicContactAction } from "@/app/actions/contacts/create-public-contact";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { InputMask } from "@/components/ui/input-mask";
import { useServerAction } from "@/hooks/use-server-action";
import { useRecaptcha } from "@/hooks/use-recaptcha";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";
import { toast } from "sonner";

const contactFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(255),
  email: z.email().min(1, "E-mail é obrigatório"),
  phone: z.string().min(10, "Telefone é obrigatório"),
  message: z.string().max(1000, "Mensagem muito longa").optional(),
  honeypot: z.string().optional(),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

const DEFAULT_CONTACT_VALUES: ContactFormValues = {
  name: "",
  email: "",
  phone: "",
  message: "",
  honeypot: "",
};

export function FaleConoscoForm() {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: DEFAULT_CONTACT_VALUES,
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });
  const { executeRecaptcha, isRecaptchaEnabled, isRecaptchaReady } =
    useRecaptcha(RECAPTCHA_ACTIONS.contactForm);

  const { execute: createContact, isLoading } = useServerAction(
    createPublicContactAction,
    {
      successMessage: "Recebemos seus dados! Entraremos em contato em breve.",
    },
  );
  const onSubmit = async (values: ContactFormValues) => {
    if (values.honeypot?.trim()) {
      return;
    }

    if (!isRecaptchaEnabled) {
      toast.error(
        "Validação anti-spam indisponível. Tente novamente em instantes.",
      );
      return;
    }

    let recaptchaToken: string;
    try {
      recaptchaToken = await executeRecaptcha();
    } catch (error) {
      console.error("Erro ao executar reCAPTCHA:", error);
      toast.error("Não foi possível validar sua solicitação. Tente novamente.");
      return;
    }

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      message: values.message?.trim() || undefined,
      honeypot: values.honeypot,
      recaptchaToken,
    };

    const response = await createContact(payload);

    if (response.success) {
      form.reset(DEFAULT_CONTACT_VALUES, {
        keepDirty: false,
        keepTouched: false,
        keepErrors: false,
        keepIsSubmitted: false,
        keepSubmitCount: false,
      });
      form.resetField("phone", {
        defaultValue: "",
        keepError: false,
        keepTouched: false,
        keepDirty: false,
      });
    }
  };

  const isSubmitting = form.formState.isSubmitting || isLoading;
  const isSubmitDisabled =
    isSubmitting || !isRecaptchaEnabled || !isRecaptchaReady;

  const messageValue = form.watch("message");
  const messageCharCount = messageValue?.length ?? 0;

  return (
    <div className="flex h-full flex-col gap-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
        >
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
            {...form.register("honeypot")}
          />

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
                    placeholder="Seu nome"
                    {...field}
                    disabled={isSubmitting}
                    autoComplete="name"
                    className="bg-white"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex flex-col gap-5 md:flex-row">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>
                    Email <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="voce@email.com"
                      {...field}
                      disabled={isSubmitting}
                      autoComplete="email"
                      className="bg-white"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>
                    Telefone <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <InputMask
                      maskType="phone"
                      placeholder="(00) 00000-0000"
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value);
                        form.clearErrors("phone");
                      }}
                      disabled={isSubmitting}
                      autoComplete="tel"
                      className="bg-white"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Mensagem</FormLabel>
                  <span className="text-muted-foreground text-xs">
                    {messageCharCount}/1000
                  </span>
                </div>
                <FormControl>
                  <Textarea
                    placeholder="Como podemos ajudar?"
                    className="min-h-24 bg-white"
                    maxLength={1000}
                    {...field}
                    disabled={isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" disabled={isSubmitDisabled}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enviar
          </Button>
          <p className="text-muted-foreground text-xs leading-snug">
            Ao enviar este formulário você concorda com a nossa{" "}
            <a href="/politicas-de-privacidade" className="underline">
              Política de Privacidade
            </a>{" "}
            e com os{" "}
            <a href="/termos-de-uso" className="underline">
              Termos de Uso
            </a>
            .
          </p>
        </form>
      </Form>
    </div>
  );
}
