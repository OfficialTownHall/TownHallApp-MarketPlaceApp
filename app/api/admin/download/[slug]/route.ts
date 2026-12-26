import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { findProductForPackage, productPackageZip } from "@/lib/licensing";

export const dynamic = "force-dynamic";

// Admin Download — no purchase / API key. Admin-authenticated package
// download for every template/plugin (row + editor buttons in the
// admin panel). Never linked from the storefront. In labelled demo
// mode (no ADMIN_PASSWORD) the package is generated from the bundled
// catalog so all 90 products (45 templates + 45 plugins) download;
// with MySQL it uses the saved
// product, redirecting to its Package Download URL when one is set.
export async function GET(
  r: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  if (!isAdminRequest(r))
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const { slug } = await context.params;
  const product = await findProductForPackage(slug);
  if (!product)
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  if (product.downloadUrl && /^https:\/\//i.test(product.downloadUrl)) return NextResponse.redirect(product.downloadUrl, 302);
  const { filename, body } = productPackageZip(product);
  return new NextResponse(new Uint8Array(body), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
