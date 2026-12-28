import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@expotrims/shared-types'],
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
