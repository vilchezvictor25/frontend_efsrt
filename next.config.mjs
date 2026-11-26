/** @type {import('next').NextConfig} */

// La URL del backend se configura con NEXT_PUBLIC_API_URL (Vercel / .env.local).
// Si no está definida, no se crean rewrites y el frontend usa rutas relativas.
const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');

const nextConfig = {
  async rewrites() {
    if (!apiUrl) return [];

    return [
      {
        source: '/api/:path*',
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
