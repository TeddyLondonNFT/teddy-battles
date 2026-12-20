/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: '/play', destination: '/beta' }];
  },
};

export default nextConfig;
