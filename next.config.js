/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    webpack: (config, { isServer }) => {
        // Ignore canvas and other problematic node modules
        config.resolve.alias = {
            ...config.resolve.alias,
            canvas: false,
            encoding: false,
        };

        // Don't bundle these on server
        if (isServer) {
            config.externals = [...(config.externals || []), 'pdfjs-dist'];
        }

        // Handle node modules for browser
        config.resolve.fallback = {
            ...config.resolve.fallback,
            canvas: false,
            fs: false,
            path: false,
        };

        return config;
    },
    // Transpile pdfjs-dist
    transpilePackages: ['pdfjs-dist'],
}

module.exports = nextConfig
