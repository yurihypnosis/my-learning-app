import type { NextConfig } from "next";

// OWASP Secure Agent Playbook（owasp-top10-web-review / A05 Security Misconfiguration）に沿ったヘッダー。
// CSP は script-src を絞らない範囲（クリックジャッキング・<base>・フォーム送信先・プラグイン）だけにしている。
// script-src まで絞るには Next.js の nonce 対応が要り、画面が壊れうるため別途やる。
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
];

const nextConfig: NextConfig = {
  // 親ディレクトリにも lockfile があるためワークスペースルートを明示
  turbopack: {
    root: __dirname,
  },
  // X-Powered-By: Next.js を出さない（フレームワーク情報を減らす）
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
