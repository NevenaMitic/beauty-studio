/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "utfs.io",
      },
    ],
  },

  async redirects() {
    return [
      {
        source: "/categories/:id",
        destination: "/services?category=:id",
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig