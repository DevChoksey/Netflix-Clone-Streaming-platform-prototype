import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Netflix Clone — Full-Stack Streaming Prototype",
  description:
    "Full-stack Netflix clone built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase PostgreSQL + RLS.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="flex min-h-full flex-col bg-[#141414] text-white">
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
