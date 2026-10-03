/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: "1mb" },
  },
  webpack: (config) => {
    // Alguns sistemas de arquivos no Windows retornam EISDIR em readlink,
    // o que quebra a resolução de módulos do webpack.
    config.resolve.symlinks = false;
    // Pelo mesmo motivo (exFAT), o cache em disco do webpack não consegue
    // gerar snapshots e só emite avisos. Desativado apenas no Windows.
    if (process.platform === "win32") config.cache = false;
    return config;
  },
};

export default nextConfig;
