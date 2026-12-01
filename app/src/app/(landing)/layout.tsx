import type { Metadata } from "next";
import { ThemeScript } from "@/components/landing/ThemeScript";
import "@/styles/landing/landing.css";

export const metadata: Metadata = {
  title: "Nexora — AI Software Team Control Plane",
  description:
    "A control plane for running an AI software team on Claude Code. Describe a feature in chat, turn it into a GitHub epic, and build every ticket in parallel into staging.",
};

export default function LandingRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-accent="factory"
      data-corners="medium"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="font-inter-var font-papermono-var text-body-default">
        {children}
      </body>
    </html>
  );
}
