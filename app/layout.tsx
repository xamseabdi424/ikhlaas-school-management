import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IKHLAAS School Management',
  description: 'IKHLAAS PRIMARY, INTERMEDIATE & KG SCHOOL'
};

export default function RootLayout({children}: Readonly&lt;{children: React.ReactNode}>) {
  return (
    &lt;html lang='en'>
      &lt;body>{children}&lt;/body>
    &lt;/html>
  );
}
