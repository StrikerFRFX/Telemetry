import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Telemetry Dashboard',
  description: 'F1 25 live telemetry dashboard'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
