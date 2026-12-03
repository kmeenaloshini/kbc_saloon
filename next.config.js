module.exports = {
  reactStrictMode: true,

  experimental: {
    outputFileTracingIncludes: {
      "/api/admin/courses": [
        "./src/generated/prisma/**/*",
      ],
    },
  },
};