"use client";

import * as React from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ProfileForm } from "@/components/forms/profile-form";
import { getCurrentUserAction } from "@/app/actions/auth";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { User } from "@/types/user";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = React.useState<User | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getCurrentUserAction();

        if (response.success && response.data) {
          setUser(response.data);
        } else {
          console.error("Erro ao carregar usuário:", response);
          toast.error(response.message || "Erro ao carregar dados do usuário");
          router.push("/admin");
        }
      } catch (error) {
        console.error("Erro ao carregar usuário:", error);
        toast.error("Erro ao carregar dados do usuário");
        router.push("/admin");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  if (isLoading || !user) {
    return (
      <div className="flex flex-1 flex-col gap-8">
        <Card>
          <Breadcrumb
            variant="light"
            items={[
              { label: "Dashboard", href: "/admin" },
              { label: "Meu Perfil" },
            ]}
            className="mb-6"
          />
          <Typography variant="h1" className="text-white">
            Meu Perfil
          </Typography>
          <div className="mt-4">
            <Typography variant="p" className="text-zinc-50">
              Atualize suas informações pessoais e senha
            </Typography>
          </div>
        </Card>
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Meu Perfil" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Meu Perfil
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Atualize suas informações pessoais e senha
          </Typography>
        </div>
      </Card>

      <ProfileForm user={user} />
    </div>
  );
}
