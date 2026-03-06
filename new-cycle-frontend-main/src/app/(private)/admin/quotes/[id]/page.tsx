"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { getQuoteAction } from "@/app/actions/quotes/get-quote";
import { QuoteForm } from "@/components/forms/quote-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import type { Quote } from "@/types/quote";

export default function QuoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const quoteId = params.id as string;

  const [quote, setQuote] = React.useState<Quote | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchQuote = async () => {
      setIsLoading(true);
      try {
        const response = await getQuoteAction({ id: quoteId });

        if (response.success && response.data) {
          setQuote(response.data);
        } else {
          toast.error(response.message || "Erro ao carregar cotação");
          router.push("/admin/quotes");
        }
      } catch (error) {
        console.error("Erro ao carregar cotação:", error);
        toast.error("Erro ao carregar cotação");
        router.push("/admin/quotes");
      } finally {
        setIsLoading(false);
      }
    };

    if (quoteId) {
      fetchQuote();
    }
  }, [quoteId, router]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!quote) {
    return null;
  }

  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Cotações", href: "/admin/quotes" },
            { label: "Detalhes da Cotação" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Detalhes da Cotação
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Visualize as informações desta cotação
          </Typography>
        </div>
      </Card>

      <QuoteForm initialData={quote} quoteId={quoteId} readOnly={true} />
    </div>
  );
}
