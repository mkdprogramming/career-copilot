import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Career Co-pilot — LinkedIn Profile & CV Assistant",
  description: "Bilingual (English/Bangla) career assistant: upload your LinkedIn PDF, get daily suggestions, job matches and an updated CV. No LinkedIn scraping — every action needs your click.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
