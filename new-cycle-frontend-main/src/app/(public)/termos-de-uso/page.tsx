import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { createPageMetadata } from "@/lib/seo";
import { envClient } from "@/lib/env.client";
import { formatPhone } from "@/lib/utils";

const whatsappNumber = envClient.NEXT_PUBLIC_WHATSAPP;
const whatsappDisplay = formatPhone(whatsappNumber);
const whatsappHref = `https://wa.me/${whatsappNumber}`;

const termsSections = [
  {
    heading: "1. Aceite e atualizações",
    paragraphs: [
      "Estes Termos de Uso regulam o acesso ao site, blog e canais digitais mantidos pela New Cycle Reabilitação.",
      "Ao navegar, realizar cadastros ou enviar informações, você reconhece e aceita as condições descritas nesta página. Alterações relevantes serão comunicadas pelos nossos canais oficiais.",
    ],
  },
  {
    heading: "2. Conteúdo e propriedade intelectual",
    paragraphs: [
      "Textos, imagens, vídeos, catálogos e marcas disponíveis em nossas plataformas pertencem à New Cycle ou são licenciados para uso específico.",
      "É permitido compartilhar materiais para fins informativos ou comerciais relacionados à marca, desde que a integridade das mensagens e a citação da fonte sejam preservadas.",
    ],
  },
  {
    heading: "3. Uso adequado dos canais",
    paragraphs: [
      "O usuário deve adotar boas práticas de segurança, evitando engenharia reversa, distribuição de códigos maliciosos ou qualquer tentativa de comprometer sistemas próprios ou de terceiros.",
      "É proibido utilizar formulários para spam, coleta não autorizada de dados ou divulgação de conteúdos ilícitos.",
    ],
    items: [
      "Fornecer informações verdadeiras e atualizadas nos formulários.",
      "Utilizar o site apenas para finalidades lícitas e compatíveis com o relacionamento comercial.",
      "Respeitar a Política de Privacidade e demais normas relacionadas ao uso de dados.",
      "Reportar atividades suspeitas ou vulnerabilidades identificadas.",
    ],
  },
  {
    heading: "4. Propostas comerciais e responsabilidades",
    paragraphs: [
      "Para fechar negócios podemos solicitar documentos adicionais, assinaturas eletrônicas ou validações específicas. Cada proposta enviada por nossos consultores possui prazo de vigência indicado no documento.",
      "Condições podem mudar conforme estoque, câmbio e tabelas de fornecedores. A New Cycle não se responsabiliza por danos decorrentes de mau uso dos equipamentos ou descumprimento de manuais e treinamentos.",
    ],
  },
  {
    heading: "5. Integrações de terceiros",
    paragraphs: [
      "Alguns recursos (players de vídeo, chat, analytics) são fornecidos por parceiros com políticas próprias. Ao interagir com essas ferramentas, consulte também os termos de cada fornecedor.",
      "Links externos são oferecidos como conveniência e não representam endosso direto.",
    ],
  },
];

export const metadata = createPageMetadata({
  title: "Termos de Uso",
  description:
    "Condições para utilizar o site e os canais oficiais da New Cycle Reabilitação.",
  path: "/termos-de-uso",
  keywords: [
    "termos de uso new cycle",
    "condições de uso",
    "regras do site new cycle",
  ],
  type: "article",
});

export default function TermosDeUsoPage() {
  return (
    <div className="p-6">
      <Card
        badge="Condições"
        title="Termos de Uso"
        titleVariant="h1"
        className="text-center text-white"
      >
        <Typography
          variant="span"
          className="mt-4 block text-sm! text-white/70"
        >
          Vigente a partir de 1º de março de 2025
        </Typography>
      </Card>

      <article className="container-ryu flex flex-col items-center gap-8 py-16 lg:py-32">
        {termsSections.map((section) => (
          <div key={section.heading} className="space-y-4">
            <Typography variant="h3" className="text-2xl! text-zinc-900">
              {section.heading}
            </Typography>
            {section.paragraphs.map((paragraph) => (
              <Typography key={paragraph} variant="p" className="text-zinc-700">
                {paragraph}
              </Typography>
            ))}
            {section.items && (
              <ul className="list-disc space-y-2 pl-5 text-sm text-zinc-700">
                {section.items.map((item) => (
                  <li key={item}>
                    <Typography variant="span" className="text-start">
                      {item}
                    </Typography>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        <div className="space-y-4">
          <Typography variant="h3" className="text-2xl! text-zinc-900">
            6. Contato e foro
          </Typography>
          <Typography variant="p" className="text-zinc-700">
            Para dúvidas, suporte ou solicitações contratuais, escreva para{" "}
            <Link
              href="mailto:contato@newcyclereab.com.br"
              className="underline"
            >
              contato@newcyclereab.com.br
            </Link>{" "}
            ou fale conosco no WhatsApp{" "}
            <Link href={whatsappHref} className="underline">
              {whatsappDisplay}
            </Link>
            . Estes termos são regidos pelas leis brasileiras e eventuais
            controvérsias serão resolvidas no foro da Comarca de São José do Rio
            Preto/SP, salvo acordo específico em contrário.
          </Typography>
        </div>
      </article>
    </div>
  );
}
