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
    <html lang="es" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('efsrt-theme');document.documentElement.dataset.theme=t==='night'?'night':'light';}catch(e){document.documentElement.dataset.theme='light';}})();`,
          }}
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
