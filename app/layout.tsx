import './globals.css';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'EFSRT - Sistema de Prácticas',
  description: 'Sistema de gestión de prácticas preprofesionales',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
