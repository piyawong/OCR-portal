import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Only use standalone in production
  ...(process.env.NODE_ENV === 'production' && { output: 'standalone' }),

  experimental: {
    typedRoutes: true,
  },

  // Enable webpack polling for Docker hot reload
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    return config;
  },
};

export default nextConfig;
