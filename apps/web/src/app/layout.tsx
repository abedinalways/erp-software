import type { Metadata } from 'next';
import { AuthBootstrapper } from '@/components/auth/auth-bootstrapper';
import { StoreProvider } from '@/store/provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'ExpoTrims Enterprise ERP',
  description:
    'Garments Trims & Accessories Enterprise ERP for ExpoTrims House.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <StoreProvider>
          <AuthBootstrapper>{children}</AuthBootstrapper>
        </StoreProvider>
      </body>
    </html>
  );
}
