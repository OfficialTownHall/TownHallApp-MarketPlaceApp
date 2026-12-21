import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The marketplace catalog is sample/demo data rendered from lib/products.json.
  // Product, shop, cart, checkout and seller pages are statically generated;
  // cart/checkout/seller state stays in the browser (localStorage), exactly
  // as in the static marketplace this app was converted from.
  reactStrictMode: true,
};

export default nextConfig;
