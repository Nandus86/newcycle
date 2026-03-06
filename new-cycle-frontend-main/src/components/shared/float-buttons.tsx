"use client";

import { Button } from "@/components/ui/button";
import { ArrowUp, MessageCircle, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import Link from "next/link";
import { envClient } from "@/lib/env.client";
import { useEffect, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

export function FloatButtons() {
  const { openCart, itemCount } = useCart();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 200);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="fixed right-6 bottom-6 z-40 flex flex-col gap-3">
      {isVisible && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                className="relative size-14 rounded-full border border-sky-800 bg-sky-600 text-white shadow-xl hover:scale-95 hover:bg-sky-600"
                onClick={openCart}
                aria-label="Abrir carrinho"
              >
                <ShoppingBag className="size-6" />
                {itemCount > 0 && (
                  <span className="absolute top-2 right-2 flex size-4 items-center justify-center rounded-full bg-black text-[10px] font-semibold">
                    {itemCount}
                  </span>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" className="font-medium">
              Carrinho
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
      {isVisible && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                className="border-zinc-20 size-14 rounded-full border shadow-xl hover:scale-95 hover:bg-zinc-100"
                variant="outline"
                onClick={() =>
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  })
                }
                aria-label="Voltar ao topo"
              >
                <ArrowUp className="size-6" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" className="font-medium">
              Topo
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              className="relative size-14 rounded-full border bg-linear-30 from-green-700 via-green-500 to-green-500 hover:scale-95"
              asChild
              aria-label="Falar no WhatsApp"
            >
              <Link
                target="_blank"
                rel="noopener noreferrer"
                href={`https://wa.me/${envClient.NEXT_PUBLIC_WHATSAPP}?text=%22Oi,%20tudo%20bem?%20Vim%20pelo%20site%20da%20New%20Cycle.%20Preciso%20de%20ajuda,%20consegue%20me%20ajudar?%22`}
                aria-label="Falar conosco via WhatsApp: (17) 99681-5322"
              >
                <MessageCircle
                  className="size-6 text-white"
                  aria-hidden="true"
                />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" className="font-medium">
            WhatsApp
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
