import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  // Produces a self-contained server for Docker/self-hosting.
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../..'),
  // The shared contract is shipped as TypeScript source, not precompiled.
  transpilePackages: ['@pinnacle/types'],
};

export default nextConfig;

