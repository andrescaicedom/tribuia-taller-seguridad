import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // RI-10: sin headers de seguridad ni poweredByHeader:false (intencional para el lab)
  poweredByHeader: true,
};

export default nextConfig;
