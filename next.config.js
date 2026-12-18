/** @type {import('next').NextConfig} */
const inOneDrive = __dirname.toLowerCase().includes("onedrive");

const nextConfig = {
  ...(inOneDrive
    ? {
        experimental: {
          webpackBuildWorker: false,
          cpus: 1,
        },
      }
    : {}),
  webpack(config)
   {
      // OneDrive file-sync locks .next files mid-build, breaking PackFileCacheStrategy renames.
      if (inOneDrive)
       {
          config.cache = false;
       }

      return config;
   },
};

module.exports = nextConfig;
