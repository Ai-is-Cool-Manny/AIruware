/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: __dirname,
  },
  async rewrites() {
    return [
      {
        source: '/audio/:path*.mp3',
        destination: 'http://198.46.198.233:3891/audio/:path*.mp3',
      },
    ]
  },
}

module.exports = nextConfig
