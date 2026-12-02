import type { Metadata } from "next";
import {
  LandingProvidersClient,
  SiteFooter,
  SiteHeader,
} from "@/components/landing";
import { ScrollTop } from "@/components/landing/ScrollTop";

export const metadata: Metadata = {
  title: "Member account — Canma",
  description: "Sign in, register, or verify your Canma member account.",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <LandingProvidersClient />
      <SiteHeader />
      <main className="main">{children}</main>
      <SiteFooter />
      <ScrollTop />
    </>
  );
}
