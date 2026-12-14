const nextConfig = {
  async redirects() {
    return [{ source: "/lab", destination: "/guides", permanent: true }];
  },
};

export default nextConfig;
