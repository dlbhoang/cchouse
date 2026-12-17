// process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

/** @type {import('next').NextConfig} */
module.exports = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  swcMinify: true,
  reactStrictMode: true,
  output: 'standalone',
  // Chỉ khai báo khi build production: Turbopack (next dev --turbo) từ chối chạy nếu có compiler.removeConsole.
  ...(process.env.NODE_ENV === 'production' ? { compiler: { removeConsole: true } } : {}),
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'batdongsan.blob.core.windows.net',
        port: '',
        pathname: '/cchouse/**',
      },
    ],
  },
  // Dev only: drop routes idle >60s from memory so long test sessions don't grow to several GB.
  onDemandEntries: { maxInactiveAge: 60_000, pagesBufferLength: 3 },
};
// module.exports = withPWA(
//   {
//     swcMinify: true,
//     reactStrictMode: true,
//     eslint: {
//       dirs: ["src"],
//       // Warning: This allows production builds to successfully complete even if
//       // your project has ESLint errors.
//       // ignoreDuringBuilds: true,
//     },
//     // compiler:{
//     //   removeConsole: true,
//     // },
//     images: {
//       unoptimized: true,
//       remotePatterns: [
//         {
//           protocol: 'https',
//           hostname: 'batdongsan.blob.core.windows.net',
//           port: '',
//           pathname: '/cchouse/**',
//         },
//       ],
//     },
//   }

// );
