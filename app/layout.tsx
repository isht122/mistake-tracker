import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import OnboardingGate from "@/components/OnboardingGate";
import { MistakesProvider } from "@/lib/MistakesContext";
import { SubjectsProvider } from "@/lib/SubjectsContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mistake Tracker",
  description: "Write down your mistakes by subject and review them later.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-dvh bg-[#F8F7FF] text-[#1E1B4B] antialiased">
        <SubjectsProvider>
          <MistakesProvider>
            <OnboardingGate>{children}</OnboardingGate>
          </MistakesProvider>
        </SubjectsProvider>
      </body>
    </html>
  );
}
