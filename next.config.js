module.exports = {
  reactStrictMode: true,

  experimental: {
    outputFileTracingIncludes: {
      "/api/**/*": ["./src/generated/prisma/**/*"],
    },
  },
};