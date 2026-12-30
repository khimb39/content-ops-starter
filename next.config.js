/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
    env: {
        stackbitPreview: process.env.STACKBIT_PREVIEW
    },
    trailingSlash: true,
    reactStrictMode: true,
    // /account is rendered on request and reads the header and footer from content/
    outputFileTracingIncludes: {
        '/account': ['./content/**/*']
    },
    allowedDevOrigins: [
        '192.168.1.84'
    ]
};

module.exports = nextConfig;
