/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/accessories", destination: "/parts", permanent: true }];
  },
};

export default nextConfig;
