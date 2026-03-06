import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { createPageMetadata } from "@/lib/seo";
import { envClient } from "@/lib/env.client";
import { formatPhone } from "@/lib/utils";

const lastUpdatedLabel = "Atualizado em 1º de março de 2025";
const whatsappNumber = envClient.NEXT_PUBLIC_WHATSAPP;
const whatsappDisplay = formatPhone(whatsappNumber);
const whatsappHref = `https://wa.me/${whatsappNumber}`;

const rights = [
  "Confirmação da existência de tratamento e acesso aos dados armazenados.",
  "Correção de informações incompletas, inexatas ou desatualizadas.",
  "Anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade.",
  "Portabilidade a outro fornecedor, respeitando segredos comercial e industrial.",
  "Eliminação dos dados tratados com base no consentimento, salvo obrigações legais.",
  "Informação sobre compartilhamentos e direito de revogar consentimentos.",
  "Oposição ao tratamento realizado com fundamento em legítimo interesse quando houver descumprimento da LGPD.",
];

const privacySections = [
  {
    heading: "1. Finalidade desta política",
    paragraphs: [
      "Esta Política de Privacidade descreve como a New Cycle Reabilitação coleta, utiliza, armazena e compartilha dados pessoais obtidos em nossos sites, formulários, eventos e canais comerciais.",
      "Aplicamos controles administrativos, técnicos e físicos alinhados à Lei Geral de Proteção de Dados (Lei nº 13.709/18) para garantir transparência e segurança em cada etapa do tratamento.",
    ],
  },
  {
    heading: "2. Dados pessoais tratados",
    paragraphs: [
      "Coletamos somente o necessário para responder solicitações, elaborar cotações, registrar pedidos e cumprir obrigações legais.",
      "Os dados podem incluir identificação (nome completo, empresa, cargo), contato (telefone/WhatsApp, e-mail), preferências de produtos, histórico de atendimento e anexos técnicos enviados voluntariamente. Cookies essenciais podem registrar IP aproximado, navegador e páginas visitadas para segurança e métricas agregadas.",
    ],
    items: [
      "Informações fornecidas diretamente em formulários de contato, cotação ou chat.",
      "Registros de suporte comercial e pós-venda para acompanhamento de pedidos, visitas e instalações.",
      "Documentos complementares necessários para validações técnicas, fiscais ou sanitárias.",
    ],
  },
  {
    heading: "3. Uso e compartilhamento",
    paragraphs: [
      "Utilizamos os dados para enviar propostas personalizadas, acompanhar negociações, oferecer suporte pós-venda, prevenir fraudes, cumprir exigências regulatórias e melhorar nossos produtos e canais digitais.",
      "Compartilhamos informações apenas com fornecedores essenciais (CRM, hospedagem, logística, atendimento e marketing) que seguem cláusulas contratuais de confidencialidade e segurança compatíveis com a LGPD.",
      "Os registros são armazenados em provedores com criptografia em repouso, controle de acesso por perfil e auditorias frequentes. A retenção dura o período necessário para a relação comercial e cumprimento de obrigações; depois disso, os dados são eliminados ou anonimizados.",
    ],
  },
  {
    heading: "4. Direitos do titular e retenção",
    paragraphs: [
      "Você pode exercer qualquer direito previsto no artigo 18 da LGPD. O atendimento costuma ocorrer em até 15 dias, podendo exigir validação adicional para garantir sua identidade.",
    ],
    items: rights,
  },
  {
    heading: "5. Canais para contato e reclamações",
    paragraphs: [
      "Para exercer direitos, registrar reclamações ou esclarecer dúvidas sobre privacidade, envie um e-mail para ",
    ],
  },
];

export const metadata = createPageMetadata({
  title: "Política de Privacidade",
  description:
    "Conheça como a New Cycle trata dados pessoais em conformidade com a LGPD.",
  path: "/politicas-de-privacidade",
  keywords: [
    "política de privacidade new cycle",
    "lgpd new cycle",
    "dados pessoais new cycle",
  ],
  type: "article",
});

export default function PoliticasDePrivacidadePage() {
  return (
    <div className="p-6">
      <Card
        badge="LGPD"
        title="Política de Privacidade"
        titleVariant="h1"
        className="text-center text-white"
      >
        <Typography
          variant="span"
          className="mt-4 block text-sm! text-white/70"
        >
          {lastUpdatedLabel}
        </Typography>
      </Card>

      <article className="container-ryu flex flex-col items-center gap-8 py-16 lg:py-32">
        {privacySections.map((section) => (
          <div key={section.heading} className="space-y-4">
            <Typography variant="h3" className="text-2xl! text-zinc-900">
              {section.heading}
            </Typography>
            {section.paragraphs.map((paragraph) => (
              <Typography key={paragraph} variant="p" className="text-zinc-700">
                {paragraph}
                {section.heading === "5. Canais para contato e reclamações" &&
                  paragraph.endsWith("privacidade, envie um e-mail para ") && (
                    <Link
                      href="mailto:contato@newcyclereab.com.br"
                      className="underline"
                    >
                      contato@newcyclereab.com.br
                    </Link>
                  )}
                {section.heading === "5. Canais para contato e reclamações" &&
                  paragraph.endsWith("privacidade, envie um e-mail para ") &&
                  " ou fale no WhatsApp "}
                {section.heading === "5. Canais para contato e reclamações" &&
                  paragraph.endsWith("privacidade, envie um e-mail para ") && (
                    <Link href={whatsappHref} className="underline">
                      {whatsappDisplay}
                    </Link>
                  )}
                {section.heading === "5. Canais para contato e reclamações" &&
                  paragraph.endsWith("privacidade, envie um e-mail para ") &&
                  ". Ao receber o pedido podemos solicitar identificações adicionais para preservar a confidencialidade."}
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
      </article>
    </div>
  );
}
