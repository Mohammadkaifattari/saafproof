import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  // Read at run time, so it has to be copied next to the server code.
  outputFileTracingIncludes: { "/api/piles/*/*": ["./system-prompt.txt"] },
};

export default nextConfig;
