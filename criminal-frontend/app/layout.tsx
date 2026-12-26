import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import AppShellWrapper from "@/components/shell/AppShellWrapper";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "TRINETRA — Criminal Intelligence Workspace",
  description: "A unified workspace for investigations, evidence, entities, and criminal intelligence.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${mono.variable} h-full dark antialiased`}
    >
      <body className="h-full bg-background text-foreground font-sans overflow-hidden">
        <ClerkProvider>
          <AppShellWrapper>{children}</AppShellWrapper>
        </ClerkProvider>
      </body>
    </html>
  );
}
