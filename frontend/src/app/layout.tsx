import type { Metadata } from 'next';
import '../styles/globals.css';
import { Providers } from './providers';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: { default: 'City Care HMS', template: '%s | City Care HMS' },
  description: 'Hospital Management System',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
          <Toaster position="top-right" toastOptions={{ duration: 4000, success: { iconTheme: { primary: '#2a9d8f', secondary: '#fff' } }, error: { iconTheme: { primary: '#e63946', secondary: '#fff' } } }} />
        </Providers>
      </body>
    </html>
  );
}
