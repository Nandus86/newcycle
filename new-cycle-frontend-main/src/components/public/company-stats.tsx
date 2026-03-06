import { cn } from "@/lib/utils";
import { Logo } from "../ui/logo";
import { Typography } from "../ui/typography";

interface CompanyStatsProps {
  logoVariant?: "white" | "grupo";
  companyName?: string;
  className?: string;
  stats: {
    unitsSold: string;
    unitsSoldLabel: string;
    yearsInMarket: string;
    satisfaction: string;
  };
}

export function CompanyStats({
  logoVariant,
  companyName,
  stats,
  className,
}: CompanyStatsProps) {
  return (
    <figure className="flex w-full flex-col flex-wrap items-center gap-6">
      {logoVariant && companyName && (
        <>
          <Logo
            variant={logoVariant}
            alt={`logo ${companyName.toLowerCase()}`}
          />
          <figcaption className="sr-only">
            Estatísticas da {companyName}
          </figcaption>
        </>
      )}
      <dl
        className={cn(
          "flex w-full flex-wrap items-center justify-around gap-4",
          className,
        )}
      >
        <div className="flex flex-col items-center justify-center">
          <dt className="sr-only">Unidades vendidas</dt>
          <dd>
            <Typography
              variant="span"
              className="font-bold [&]:text-3xl"
              aria-label={stats.unitsSoldLabel}
            >
              {stats.unitsSold}
            </Typography>
          </dd>
          <dd>
            <Typography variant="p">unidades vendidas</Typography>
          </dd>
        </div>
        <div className="flex flex-col items-center justify-center">
          <dt className="sr-only">Anos de mercado</dt>
          <dd>
            <Typography
              variant="span"
              className="font-bold [&]:text-3xl"
              aria-label={`${stats.yearsInMarket} anos de mercado`}
            >
              {stats.yearsInMarket}
            </Typography>
          </dd>
          <dd>
            <Typography variant="p">anos de mercado</Typography>
          </dd>
        </div>
        <div className="flex flex-col items-center justify-center">
          <dt className="sr-only">Satisfação dos clientes</dt>
          <dd>
            <Typography
              variant="span"
              className="font-bold [&]:text-3xl"
              aria-label={`${stats.satisfaction} de satisfação dos clientes`}
            >
              {stats.satisfaction}
            </Typography>
          </dd>
          <dd>
            <Typography variant="p">satisfação dos clientes</Typography>
          </dd>
        </div>
      </dl>
    </figure>
  );
}
