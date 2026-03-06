import { CompanyStats } from "@/components/public/company-stats";
import { SectionTitle } from "@/components/public/section-title";
import { VideoPlayer } from "@/components/shared/video-player";
import { Card } from "@/components/ui/card";
import { assets } from "@/lib/media/assets";
import { HistoryTimeline } from "@/components/public/history-timeline";
import { Typography } from "@/components/ui/typography";
import { StructuredData } from "@/components/shared/structured-data";
import { companyStoryStructuredData, createPageMetadata } from "@/lib/seo";

const historyEvents = [
  {
    title: "1980",
    description:
      "Nasce a primeira empresa da família Pantaleão: uma modesta fábrica de blocos e palanques de cimento, batizada de Grupo Pantaleão Blocos, onde tudo começou.",
    image: assets.history.start,
    imageAlt: "Construção com alguns trabalhadores",
  },
  {
    title: "1989",
    description:
      "Com o olhar atento às demandas do mercado, a empresa migra para a fabricação de móveis tubulares, iniciando uma nova fase industrial.",
    image: assets.history.one,
    imageAlt: "Caminhão da art panta",
  },
  {
    title: "2000",
    description:
      "Surge o Grupo Lion, com duas frentes inovadoras: a produção dos populares patinetes Tic-Tac e o lançamento da linha de equipamentos para musculação Lion Fitness.",
    image: assets.history.two,
    imageAlt: "Galpão inicial do Grupo Lion",
  },
  {
    title: "2007",
    description:
      "A Lion Fitness ganha força com a inauguração de seu galpão de fabricação próprio, dando início a uma produção mais estruturada e independente.",
    image: assets.history.three,
    imageAlt: "Galpão da Lion Fitness",
  },
  {
    title: "2011",
    description:
      "O Grupo amplia sua atuação com a abertura de uma nova filial em Paranaíba (MS), onde passa a produzir também sistemas de climatização industrial.",
    image: assets.history.four,
    imageAlt: "Foto tirada de drone de todos os Galpões do Grupo Lion",
  },
  {
    title: "2020",
    description:
      "Com mais de duas décadas de experiência e solidez no mercado nacional, nasce a New Cycle — uma marca focada exclusivamente no desenvolvimento de equipamentos para reabilitação. Seu propósito: transformar vidas por meio da fisioterapia especializada e acessível.",
    image: assets.history.now,
    imageAlt: "Estrutura atual do Grupo Lion",
  },
];

export const metadata = createPageMetadata({
  title: "Nossa História e Legado",
  description:
    "Conheça a trajetória de mais de 45 anos do Grupo Lion e da New Cycle, referência nacional em tecnologia para fisioterapia e reabilitação.",
  path: "/empresa",
  keywords: ["história new cycle", "grupo lion", "empresa de reabilitação"],
});

export default function EmpresaPage() {
  const historiaHeadingId = "historia-heading";
  const trajetoriaHeadingId = "trajetoria-heading";
  const historiaMovimentoHeadingId = "historia-movimento-heading";

  return (
    <>
      <div className="p-6">
        <Card
          title="Conheça Nossa História"
          badge="Empresa"
          titleVariant="h1"
        />
      </div>
      <section
        aria-labelledby={historiaHeadingId}
        className="bg-card-bullets px-6 py-16 lg:py-32"
      >
        <div className="container-ryu flex flex-col items-center gap-24">
          <Typography variant="h2" id={historiaHeadingId} className="sr-only">
            História da empresa
          </Typography>
          <CompanyStats
            className="justify-center text-center md:gap-24"
            companyName="New Cycle Reabilitação"
            stats={{
              unitsSold: "+500",
              unitsSoldLabel: "Mais de 500 unidades vendidas",
              yearsInMarket: "45",
              satisfaction: "98%",
            }}
          />
          <VideoPlayer
            src={assets.tetimonials.institucional}
            className="rounded-xl border-2 border-white bg-sky-950"
          />
        </div>
      </section>

      <section
        aria-labelledby={trajetoriaHeadingId}
        className="px-6 py-16 lg:py-32"
      >
        <div className="container-ryu flex flex-col items-center gap-24">
          <SectionTitle
            id={trajetoriaHeadingId}
            title="Uma Trajetória de 45 anos Dedicados ao Movimento"
            badge="Legado"
            description="Da fabricação artesanal ao pioneirismo em tecnologia para fisioterapia, conheça a jornada da New Cycle, construída com propósito e inovação."
            orientation="left"
          />
          <div className="flex flex-col gap-6">
            <Typography variant="p">
              A New Cycle nasceu em 2020 como parte do Grupo Lion, resultado de
              uma trajetória que começou nos anos 1980 com os irmãos Pantaleão e
              evoluiu até se tornar uma das maiores indústrias de equipamentos
              da América do Sul. Após décadas de inovação no setor fitness com a
              Lion Fitness, o grupo identificou uma nova necessidade: soluções
              tecnológicas para reabilitação física e neurológica.
            </Typography>
            <Typography variant="p">
              Surgimos com o propósito de transformar o tratamento de pacientes
              em todas as fases da vida, com foco especial em pediatria e
              neurofuncional, por meio de equipamentos modernos, seguros e
              eficazes. Em parceria com instituições acadêmicas e especialistas,
              desenvolvemos protocolos e produtos que hoje estão presentes em
              clínicas e hospitais de todo o Brasil.
            </Typography>
            <Typography variant="p">
              Com mais de 240 colaboradores e 30 mil m² de estrutura fabril, a
              New Cycle rapidamente se tornou referência nacional em
              fisioterapia e reabilitação. Seguimos em expansão, levando um novo
              ciclo de esperança, saúde e autonomia para milhares de pessoas no
              Brasil e no mundo.
            </Typography>
          </div>
        </div>
      </section>

      <section
        aria-labelledby={historiaMovimentoHeadingId}
        className="bg-linear-0 from-white via-sky-100 to-white px-6 py-16 lg:py-32"
      >
        <div className="container-ryu flex flex-col items-center gap-24">
          <SectionTitle
            id={historiaMovimentoHeadingId}
            title="Nossa História em Movimento"
            badge="Evolução"
            description="Acompanhe os marcos que transformaram uma pequena iniciativa familiar em uma referência nacional em equipamentos de reabilitação."
          />
          <HistoryTimeline events={historyEvents} />
        </div>
      </section>
      <StructuredData data={companyStoryStructuredData()} />
    </>
  );
}
