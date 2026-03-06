"use client";

import * as React from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { BannerForm } from "@/components/forms/banner-form";
import { getBannerAction } from "@/app/actions/banners";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { Banner } from "@/types/banner";

interface EditBannerPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditBannerPage({ params }: EditBannerPageProps) {
  const router = useRouter();
  const [banner, setBanner] = React.useState<Banner | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [bannerId, setBannerId] = React.useState<string>("");

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const resolvedParams = await params;
        setBannerId(resolvedParams.id);

        const bannerResponse = await getBannerAction({
          id: resolvedParams.id,
        });

        if (bannerResponse.success && bannerResponse.data) {
          setBanner(bannerResponse.data);
        } else {
          console.error("Erro ao carregar banner:", bannerResponse);
          toast.error(bannerResponse.message || "Erro ao carregar banner");
          router.push("/admin/banners");
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast.error("Erro ao carregar dados");
        router.push("/admin/banners");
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
            { label: "Banners", href: "/admin/banners" },
            { label: "Editar" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Editar Banner
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Atualize o link do banner{" "}
            <strong>
              {banner?.media.title || banner?.media.filename || "Carregando..."}
            </strong>
          </Typography>
        </div>
      </Card>

      {isLoading || !banner ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <BannerForm initialData={banner} bannerId={bannerId} />
      )}
    </div>
  );
}
