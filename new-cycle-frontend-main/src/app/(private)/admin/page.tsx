import { adminNavItems } from "@/lib/menus";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <Card>
        <Typography variant="h1" className="text-white">
          Bem vindo!
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie todo o conteúdo do site New Cycle Reabilitação
          </Typography>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {adminNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} href={item.href}>
              <div className="bg-background group rounded-lg border p-6 shadow-sm transition-all hover:shadow-md">
                <div className="mb-4 flex items-center justify-between">
                  <div className="text-primary flex size-10 items-center justify-center rounded-full bg-zinc-950">
                    <Icon className="size-5 text-white" />
                  </div>
                  <ArrowUpRight className="size-5 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <Typography variant="h3" className="text-lg lg:text-lg">
                  {item.label}
                </Typography>
                <p className="mt-2 text-sm">{item.description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
