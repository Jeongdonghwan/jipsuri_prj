/** @type {import('next').NextConfig} */
module.exports = {
  output: 'export',
  trailingSlash: false,   // 예전 도메인 주소(/main·/map·/grid·/intro)를 / 없이 200 으로 — / 붙은 주소의 301 은 nginx,
  images: { unoptimized: true },
  ...(process.env.OUT_DIR ? { distDir: process.env.OUT_DIR } : {}),   // 다른 폴더에 빌드할 때(out 을 건드리지 않고 확인)
};
