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
  title: "INTELLI·TRACE — Criminal Intelligence & Investigation System",
  description: "Secure criminal intelligence analysis, forensic evidence processing and network linkage platform",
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
      <body className="h-full bg-[#0B1120] text-[#F8FAFC] font-sans overflow-hidden">
        <ClerkProvider>
          <AppShellWrapper>{children}</AppShellWrapper>
        </ClerkProvider>
      </body>
    </html>
  );
}
