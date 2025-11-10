import type { Metadata } from "next";
import {inter} from './style/fonts'
import "./globals.css";


export const metadata: Metadata = {
  title: "BTC and SOL prices",
  description: "BTC and SOL prices",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${inter.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
