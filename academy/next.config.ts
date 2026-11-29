import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      // Бесшовная интеграция страниц Portal (Разделы A и B) под единым доменом
      { source: '/portal-home', destination: '/portal/index.html' },
      { source: '/kazakhstan', destination: '/portal/kazakhstan.html' },
      { source: '/catalog', destination: '/portal/catalog.html' },
      { source: '/international', destination: '/portal/international.html' },
      { source: '/law-in-europe', destination: '/portal/law-in-europe.html' },
      { source: '/scholarships', destination: '/portal/scholarships.html' },
      { source: '/languages', destination: '/portal/languages.html' },
      { source: '/english-resources', destination: '/portal/english-resources.html' },
      // Казахскоязычные страницы Portal
      { source: '/kz', destination: '/portal/kz/index.html' },
      { source: '/kz/kazakhstan', destination: '/portal/kz/kz-kazakhstan.html' },
      { source: '/kz/catalog', destination: '/portal/kz/kz-catalog.html' },
      { source: '/kz/international', destination: '/portal/kz/kz-international.html' },
      { source: '/kz/law-in-europe', destination: '/portal/kz/kz-law-in-europe.html' },
      { source: '/kz/scholarships', destination: '/portal/kz/kz-scholarships.html' },
      { source: '/kz/languages', destination: '/portal/kz/kz-languages.html' },
      { source: '/kz/english-resources', destination: '/portal/kz/kz-english-resources.html' },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
