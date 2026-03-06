"use client";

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
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/hooks/use-cart";
import { createPublicQuoteAction } from "@/app/actions/quotes";
import { useServerAction } from "@/hooks/use-server-action";
import { toast } from "sonner";
import { InputMask } from "../ui/input-mask";
import { useRecaptcha } from "@/hooks/use-recaptcha";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";

const contactFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(255),
  phone: z.string().min(1, "Telefone é obrigatório").max(50),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  honeypot: z.string().optional(),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

interface CartContactFormProps {
  onSuccess?: () => void;
}

export function CartContactForm({ onSuccess }: CartContactFormProps) {
  const router = useRouter();
  const { items, clearCart, itemCount } = useCart();
  const { executeRecaptcha, isRecaptchaEnabled, isRecaptchaReady } =
    useRecaptcha(RECAPTCHA_ACTIONS.quoteRequest);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      address: "",
      honeypot: "",
    },
  });

  const { execute: createQuote, isLoading } = useServerAction(
    createPublicQuoteAction,
    {
      onError: (error) => {
        toast.error(error || "Erro ao enviar cotação");
      },
    },
  );

  const onSubmit = async (data: ContactFormValues) => {
    if (data.honeypot?.trim()) {
      return;
    }

    if (items.length === 0) {
      toast.error("Adicione pelo menos um produto ao carrinho");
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

    try {
      const response = await createQuote({
        contact: data,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          productName: item.product?.name,
        })),
        recaptchaToken,
      });

      if (response?.success && response.data) {
        clearCart();
        router.push(`/obrigado?quote=${response.data.id}`);
        onSuccess?.();
      }
    } catch (error) {
      console.error("Erro ao criar cotação:", error);
    }
  };

  if (itemCount === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      <Separator />

      <div>
        <Typography variant="h4" className="mb-2 text-lg! font-semibold">
          Faça sua cotação
        </Typography>
        <Typography variant="p" className="text-muted-foreground m-0! text-sm!">
          Preencha seus dados para receber a cotação
        </Typography>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
            {...form.register("honeypot")}
          />

          {/* Nome */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Nome <span className="text-red-600">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Seu nome completo"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Telefone */}
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Telefone <span className="text-red-600">*</span>
                </FormLabel>
                <FormControl>
                  <InputMask
                    maskType="phone"
                    placeholder="(00) 00000-0000"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="seu@email.com"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Endereço */}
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
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Botão Submit */}
          <Button
            type="submit"
            size="lg"
            className="mt-4 w-full bg-green-700 hover:bg-green-600"
            disabled={
              isLoading ||
              items.length === 0 ||
              !isRecaptchaEnabled ||
              !isRecaptchaReady
            }
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Solicitar Cotação
          </Button>
          <p className="text-muted-foreground text-center text-xs leading-snug">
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
