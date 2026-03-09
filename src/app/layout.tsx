import type { Metadata } from 'next';
import localFont from "next/font/local";
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

// Configure the local font
const googleSans = localFont({
  src: [
    { path: 'fonts/GoogleSans-Regular.ttf', weight: '400', style: 'normal' },
    { path: 'fonts/GoogleSans-Medium.ttf', weight: '500', style: 'normal' },
    { path: 'fonts/GoogleSans-Bold.ttf', weight: '700', style: 'normal' },
  ],
  variable: '--font-google-sans',
});

export const metadata: Metadata = {
  title: 'Cymbal Activewear Virtual Try-On',
  description: 'An immersive virtual try-on experience.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={googleSans.variable}>
      <body className="font-sans min-h-screen bg-background text-foreground">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
