import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getQuoteAction } from "@/app/actions/quotes";
import { Card } from "@/components/ui/card";
import { formatPhone } from "@/lib/utils";
import type { Metadata } from "next";
import { ObrigadoTracking } from "@/components/public/obrigado-tracking";

export const metadata: Metadata = {
  title: "Obrigado Pela sua Cotação",
  description: "Cotação realizada com sucesso!",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

interface ObrigadoPageProps {
  searchParams: Promise<{ quote?: string }>;
}

export default async function ObrigadoPage(props: ObrigadoPageProps) {
  const searchParams = await props.searchParams;
  const quoteId = searchParams.quote;

  // Se não tiver quote ID, redireciona para home
  if (!quoteId) {
    redirect("/");
  }

  const response = await getQuoteAction({ id: quoteId });

  // Se falhar ao buscar, redireciona para home
  if (!response.success || !response.data) {
    redirect("/");
  }

  const quote = response.data;
  const totalItems =
    quote.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <div className="p-6">
      <ObrigadoTracking quoteId={quote.id} />
      <Card
        title="Cotação enviado com sucesso!"
        badge="Obrigado"
        variant="success"
        titleVariant="h1"
      >
        <Typography
          variant="p"
          className="mx-auto mt-4 max-w-2xl text-center text-white lg:!text-lg"
        >
          Obrigado por entrar em contato. Nossa equipe comercial analisará sua
          solicitação e retornará em breve com a melhor proposta.
        </Typography>
      </Card>

      <div className="container-ryu flex flex-col items-center gap-8 py-16 lg:py-32">
        {/* Card de resumo */}
        <section
          className="w-full rounded-2xl border bg-white shadow-sm"
          aria-labelledby="resumo-cotacao-heading"
        >
          {/* Header do card */}
          <div className="border-b bg-gradient-to-br from-sky-50 to-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <Typography
                  variant="h2"
                  id="resumo-cotacao-heading"
                  className="mb-1 text-xl! font-semibold"
                >
                  Resumo da Cotação
                </Typography>
                <Typography variant="span" className="text-sm text-zinc-600">
                  ID: {quote.id.slice(0, 8)}... (primeiros 8 caracteres)
                </Typography>
              </div>
              <Badge
                variant="sky"
                aria-label={`Total de ${totalItems} ${totalItems === 1 ? "item" : "itens"} na cotação`}
              >
                {totalItems} {totalItems === 1 ? "item" : "itens"}
              </Badge>
            </div>
          </div>

          <div className="p-6">
            {/* Informações de contato */}
            {quote.contact && (
              <div className="mb-8">
                <div className="mb-4 flex items-center gap-2">
                  <Typography variant="h3" className="text-base! font-semibold">
                    Seus dados
                  </Typography>
                </div>

                <dl className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col items-start gap-2 rounded-xl bg-zinc-50 p-4">
                    <dt className="text-xs font-semibold text-zinc-900">
                      Nome
                    </dt>
                    <dd className="text-zinc-700 capitalize">
                      {quote.contact.name}
                    </dd>
                  </div>

                  <div className="flex flex-col items-start gap-2 rounded-xl bg-zinc-50 p-4">
                    <dt className="text-xs font-semibold text-zinc-900">
                      Telefone
                    </dt>
                    <dd className="text-zinc-700">
                      {formatPhone(quote.contact.phone)}
                    </dd>
                  </div>

                  {quote.contact.email && (
                    <div className="flex flex-col items-start gap-2 rounded-xl bg-zinc-50 p-4">
                      <dt className="text-xs font-semibold text-zinc-900">
                        Email
                      </dt>
                      <dd className="break-all text-zinc-700">
                        {quote.contact.email}
                      </dd>
                    </div>
                  )}

                  {quote.contact.address && (
                    <div className="flex flex-col items-start gap-2 rounded-xl bg-zinc-50 p-4">
                      <dt className="text-xs font-semibold text-zinc-900">
                        Endereço
                      </dt>
                      <dd className="text-zinc-700">{quote.contact.address}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            <Separator className="my-6" />

            {/* Produtos solicitados */}
            {quote.items && quote.items.length > 0 && (
              <div className="flex flex-col gap-4">
                <Typography variant="h3" className="text-base! font-semibold">
                  Produtos solicitados
                </Typography>

                <ol className="space-y-3">
                  {quote.items.map((item) => (
                    <li
                      key={item.id}
                      className="group flex items-center justify-between rounded-xl border bg-gradient-to-r from-zinc-50 to-white p-4 transition-all hover:shadow-md"
                    >
                      <div className="flex items-center gap-4">
                        <Typography variant="span">
                          {item.product?.name || "Produto"}
                        </Typography>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-full bg-white px-6 py-2 shadow-sm md:gap-2 md:px-4">
                        <Typography variant="span" className="text-sm!">
                          Qtd:
                        </Typography>
                        <Typography
                          variant="span"
                          className="text-sm font-semibold md:text-base"
                        >
                          {item.quantity}
                        </Typography>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* Próximos passos */}
        <section
          className="w-full rounded-xl border-2 border-sky-200 bg-gradient-to-br from-sky-50 to-white p-6"
          aria-labelledby="proximos-passos-heading"
        >
          <Typography
            variant="h2"
            id="proximos-passos-heading"
            className="text-xl! font-semibold text-sky-900"
          >
            Próximos passos
          </Typography>
          <Typography variant="p" className="text-sky-800">
            Nossa equipe comercial analisará sua solicitação e entrará em
            contato através do telefone ou email informado para apresentar a
            melhor proposta. O prazo médio de resposta é de{" "}
            <strong>1 dia útil</strong>.
          </Typography>
        </section>

        <Button asChild size="lg" className="min-w-[200px]">
          <Link href="/">
            <ArrowLeft className="mr-2 size-4" />
            Voltar ao início
          </Link>
        </Button>
      </div>
    </div>
  );
}
