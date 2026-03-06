"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { menuItems } from "@/lib/menus";
import { Menu, ShoppingBag } from "lucide-react";
import { ActiveLink } from "../ui/active-link";
import { Typography } from "../ui/typography";
import { Logo } from "../ui/logo";
import { SocialIcons } from "../ui/social-icons";
import { Separator } from "../ui/separator";
import { CartList } from "../public/cart-list";
import { CartContactForm } from "../forms/cart-contact-form";
import { useCart } from "@/hooks/use-cart";
import { useMobileMenu } from "@/hooks/use-mobile-menu";

export function Header() {
  const {
    isMobileMenuOpen,
    openMobileMenu,
    closeMobileMenu,
    setMobileMenuOpen,
  } = useMobileMenu();
  const { itemCount, isCartOpen, openCart, closeCart, setCartOpen } = useCart();

  return (
    <header className="container-ryu flex items-center justify-between px-6 py-8 transition-all duration-300">
      <div className="transition-all duration-300">
        <Logo variant="colored" preload />
      </div>
      <div className="flex items-center gap-3 lg:gap-12">
        <nav className="hidden lg:block">
          <ul className="flex gap-6">
            {menuItems.map((item) => {
              return (
                <li key={item.href}>
                  <ActiveLink href={item.href}>{item.label}</ActiveLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <Button
          variant="ghost"
          className="size-14 lg:hidden"
          onClick={openMobileMenu}
          aria-label="Abrir menu de navegação"
        >
          <Menu className="size-6" />
        </Button>
        <Button
          className="relative size-14 cursor-pointer border-sky-800 bg-sky-600 hover:bg-sky-600 focus:bg-sky-600"
          onClick={openCart}
          aria-label="Abrir carrinho de cotação"
        >
          <ShoppingBag className="size-6 text-white" />
          {itemCount > 0 && (
            <div className="absolute right-2.5 bottom-2.5 size-4 rounded-full bg-black">
              <Typography
                variant="span"
                className="absolute top-1/2 left-1/2 -translate-1/2 sm:text-[10px]"
              >
                {itemCount}
              </Typography>
            </div>
          )}
        </Button>
      </div>

      {/* Mobile Menu Sheet */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="right"
          className="flex w-[300px] flex-col gap-8 p-6 sm:w-[400px]"
        >
          <SheetHeader className="p-0">
            <SheetTitle className="sr-only">Menu de Navegação</SheetTitle>
            <Logo variant="colored" width={100} height={34} />
          </SheetHeader>
          <Separator />
          <nav className="py-8">
            <ul className="flex flex-col gap-6">
              {menuItems.map((item) => {
                return (
                  <li key={item.href}>
                    <ActiveLink
                      href={item.href}
                      onClick={closeMobileMenu}
                      className="block sm:text-lg"
                    >
                      {item.label}
                    </ActiveLink>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Separator />
          <SocialIcons variant="circle" color="sky" size="default" />
        </SheetContent>
      </Sheet>

      {/* Cart Sheet */}
      <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
        <SheetContent
          side="right"
          className="flex w-[300px] flex-col gap-6 overflow-y-auto p-6 sm:w-[500px]"
        >
          <SheetHeader className="flex flex-row items-center gap-3 p-0">
            <ShoppingBag className="size-5" />
            <SheetTitle>Cotação</SheetTitle>
          </SheetHeader>

          <CartList />

          <CartContactForm onSuccess={closeCart} />
        </SheetContent>
      </Sheet>
    </header>
  );
}
