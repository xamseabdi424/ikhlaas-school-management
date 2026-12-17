import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IKHLAAS School Management',
  description: 'IKHLAAS PRIMARY, INTERMEDIATE & KG SCHOOL'
};

export default function RootLayout({children}: Readonly＜{children: React.ReactNode}＞) {
  return (
    ＜html lang='en'＞
      ＜body＞{children}＜/body＞
    ＜/html＞
  );
}
