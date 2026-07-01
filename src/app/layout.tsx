import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Diagram Editor",
  description: "AI-powered PlantUML & Mermaid diagram editor with bi-directional editing",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased overflow-hidden">
        {children}
      </body>
    </html>
  );
}
