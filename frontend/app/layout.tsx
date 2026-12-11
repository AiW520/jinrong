import type { Metadata } from "next";
import { AppFrame } from "@/components/app-frame";
import { Providers } from "@/components/providers";
import "./globals.css";
import "./terminal.css";

export const metadata: Metadata = {
  title: "MARKET RADAR",
  description: "全球金融市场智能情报雷达",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <Providers>
          <AppFrame>{children}</AppFrame>
        </Providers>
      </body>
    </html>
  );
}
