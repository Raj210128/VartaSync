import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VartaSync — AI Voice Agent Command Center",
  description: "Real-time AI voice agent for Rupeezy partner lead conversion. Sub-1s latency, multilingual Hinglish support, live lead scoring.",
  keywords: ["AI voice agent", "lead conversion", "Rupeezy", "partner program", "sales automation"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
