import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IKHLAAS School Management",
  description: "IKHLAAS School Management System",
};

export default function RootLayout({
  children,
}: Readonly {
  children: React.ReactNode;
}) {
  return (
    html lang="en">
      {children}
    /body>
    /html>
  );
}
