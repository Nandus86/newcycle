import React from "react";
import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import { LgpdBanner } from "@/components/public/lgpd-banner";
import { FloatButtons } from "@/components/shared/float-buttons";
import { ThirdPartyScripts } from "@/components/public/third-party-scripts";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <LgpdBanner />
      <FloatButtons />
      <ThirdPartyScripts />
    </>
  );
}
