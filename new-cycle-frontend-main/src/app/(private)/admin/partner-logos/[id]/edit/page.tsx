"use client";

import * as React from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { PartnerLogoForm } from "@/components/forms/partner-logo-form";
import { getPartnerLogoAction } from "@/app/actions/partner-logos";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { PartnerLogo } from "@/types/partner-logo";

interface EditPartnerLogoPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditPartnerLogoPage({
  params,
}: EditPartnerLogoPageProps) {
  const router = useRouter();
  const [partnerLogo, setPartnerLogo] = React.useState<PartnerLogo | null>(
    null,
  );
  const [isLoading, setIsLoading] = React.useState(true);
  const [partnerLogoId, setPartnerLogoId] = React.useState<string>("");

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const resolvedParams = await params;
        setPartnerLogoId(resolvedParams.id);

        const partnerLogoResponse = await getPartnerLogoAction({
          id: resolvedParams.id,
        });

        if (partnerLogoResponse.success && partnerLogoResponse.data) {
          setPartnerLogo(partnerLogoResponse.data);
        } else {
          console.error("Erro ao carregar logo:", partnerLogoResponse);
          toast.error(
            partnerLogoResponse.message || "Erro ao carregar logo do parceiro",
          );
          router.push("/admin/partner-logos");
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast.error("Erro ao carregar dados");
        router.push("/admin/partner-logos");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [params, router]);

  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Logos de Parceiros", href: "/admin/partner-logos" },
            { label: "Editar" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Editar Logo
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Ajuste o nome ou link da logo{" "}
            <strong>{partnerLogo?.name || "Carregando..."}</strong>
          </Typography>
        </div>
      </Card>

      {isLoading || !partnerLogo ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <PartnerLogoForm
          initialData={partnerLogo}
          partnerLogoId={partnerLogoId}
        />
      )}
    </div>
  );
}
