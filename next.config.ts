import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    return [
      ...["/services/branding", "/services/brand-identity", "/branding", "/brand-identity"].map(prefix => ({
        source: `${prefix}/:child(brand-strategy|visual-identity)`,
        destination: "/services/branding",
        permanent: true,
      })),
      { source: "/branding", destination: "/services/branding", permanent: true },
      { source: "/:child(brandstrategy|brand-strategy|visual-identity)", destination: "/services/branding", permanent: true },
      { source: "/brand-identity/:path*", destination: "/services/branding/:path*", permanent: true },
      { source: "/services/brand-identity/:path*", destination: "/services/branding/:path*", permanent: true },
      { source: "/website-design-and-development/:path*", destination: "/services/digital-ecosystem/:path*", permanent: true },
      { source: "/digital-ecosystem/:path*", destination: "/services/digital-ecosystem/:path*", permanent: true },
    ];
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [{ protocol: "https", hostname: "cdn.prod.website-files.com" }, { protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
  },
};
export default config;
