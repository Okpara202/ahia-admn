import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Dispute evidence, chat images, and shop/product media are uploaded to
      // Cloudinary on the backend; we render the returned URLs via next/image.
      { protocol: "https", hostname: "res.cloudinary.com" },
      // Google OAuth users carry a Google avatar URL.
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
