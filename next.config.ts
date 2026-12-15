import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // the Docker image runs .next/standalone/server.js: only the files the server needs, without node_modules
  output: 'standalone',
};

export default nextConfig;
