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
      <body className="min-h-screen antialiased">
        <StoreProvider>
          <AuthBootstrapper>{children}</AuthBootstrapper>
        </StoreProvider>
      </body>
    </html>
  );
}
