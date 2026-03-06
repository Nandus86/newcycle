import { SectionTitle } from "../section-title";
import { Button } from "@/components/ui/button";
import { VideoPlayer } from "@/components/shared/video-player";
import { assets } from "@/lib/media/assets";
import Link from "next/link";

export function Partner() {
  const headingId = "partners-heading";

  return (
    <section
      id="parcerias"
      aria-labelledby={headingId}
      className="px-6 py-16 lg:py-32"
    >
      <div className="bg-card-bullets">
        <div className="container-ryu flex flex-col items-center gap-24">
          <SectionTitle
            id={headingId}
            title="Juntos, Podemos, Reabilitar Mais Vidas"
            badge="Parceria"
            description="Ajudamos clínicas e profissionais a devolverem movimento, autonomia e dignidade a milhares de pacientes. Acreditamos na tecnologia como ponte entre o cuidado e a transformação real."
          />
          <Button asChild>
            <Link href="/produtos">Peça uma cotação agora</Link>
          </Button>
          <div className="grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
            <VideoPlayer
              src={assets.tetimonials.ana}
              className="aspect-auto rounded-xl border-2 border-white bg-sky-950"
            />
            <VideoPlayer
              src={assets.tetimonials.andreas}
              className="aspect-auto rounded-xl border-2 border-white bg-sky-950"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
