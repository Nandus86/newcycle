import { SectionTitle } from "../section-title";
import { CardWhy } from "../card-why";
import { assets } from "@/lib/media/assets";
import {
  BadgeCheck,
  Blocks,
  Brain,
  Building2,
  CalendarCheck,
  Map,
  NotebookPen,
  Phone,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
} from "lucide-react";

export function Why() {
  return (
    <section
      id="porque-escolher-new-cycle"
      aria-labelledby="why-title"
      className="bg-linear-0 from-white via-sky-100 to-white px-6 py-16 lg:py-32"
    >
      <div className="container-ryu flex flex-col gap-12 md:gap-24">
        <SectionTitle
          id="why-title"
          title="Por que Escolher a New Cycle"
          badge="Confiança"
          description="Mais de duas décadas entregando tecnologia, suporte e resultados para quem reabilita com propósito."
          orientation="left"
        />
        <div className="flex flex-col gap-12">
          <CardWhy
            title="Suporte Técnico Especializado"
            description="Acompanhamos você antes, durante e depois da compra. Nosso suporte técnico é humano, rápido e eficiente:"
            bullets={[
              {
                icon: BadgeCheck,
                text: "Consultoria na escolha do equipamento ideal",
              },
              {
                icon: NotebookPen,
                text: "Treinamento prático após a instalação",
              },
              {
                icon: Phone,
                text: "Suporte por WhatsApp, telefone e presencial",
              },
              {
                icon: Users,
                text: "Equipe com experiência em fisioterapia e reabilitação",
              },
            ]}
            image={assets.why.callcenter}
            imageAlt="Atendente sorridente usando headset em call center prestando suporte técnico"
            orientation="left"
            isFirstCard
          />
          <CardWhy
            title="Entrega Técnica com Frota Própria"
            description="Garantimos que tudo chegue rápido, com segurança e já pronto para uso. Sua clínica não perde tempo:"
            bullets={[
              {
                icon: UserCheck,
                text: "Entrega feita por profissionais da New Cycle",
              },
              {
                icon: Blocks,
                text: "Montagem completa no local",
              },
              {
                icon: CalendarCheck,
                text: "Agendamento flexível e rastreamento da entrega",
              },
              {
                icon: ShieldCheck,
                text: "Equipamentos testados na instalação",
              },
            ]}
            image={assets.why.truck}
            imageAlt="Caminhão de entrega da New Cycle transportando equipamentos de fisioterapia"
            orientation="right"
          />
          <CardWhy
            title="45 Anos de Mercado"
            description="Experiência não se improvisa. São décadas acompanhando a evolução da fisioterapia no Brasil:"
            bullets={[
              {
                icon: Map,
                text: "Referência nacional em equipamentos de reabilitação",
              },
              {
                icon: Building2,
                text: "Presença em mais de 500 clínicas e hospitais",
              },
              {
                icon: Brain,
                text: "Know-how em reabilitação pediátrica e neurológica",
              },
              {
                icon: Star,
                text: "Marca lembrada por quem realmente entende do setor",
              },
            ]}
            image={assets.why.lion}
            imageAlt="Galpões do grupo lion e new cycle em funcionamento"
            orientation="left"
          />
        </div>
      </div>
    </section>
  );
}
