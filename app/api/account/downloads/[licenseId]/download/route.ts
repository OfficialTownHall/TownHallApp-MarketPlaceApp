import { NextRequest, NextResponse } from "next/server";
import { db, hasDatabase } from "@/lib/db";
import { sessionUser } from "@/lib/auth";
import { isAdminRequest } from "@/lib/admin-auth";
import { productPackageZip } from "@/lib/licensing";

export const dynamic = "force-dynamic";
type Any = any;

// Purchase-gated package download: the license owner (account or
// matching buyer e-mail) or a Marketplace admin only. Returns the
// package ZIP alone — the API key is never inside the download. If
// the product has an admin-set Package Download URL, redirect to it
// only after the same ownership check.
export async function GET(
  r: NextRequest,
  context: { params: Promise<{ licenseId: string }> },
) {
  if (!hasDatabase())
    return NextResponse.json(
      { error: "Demo mode: no database is configured, so there are no purchases to download." },
      { status: 503 },
    );
  const { licenseId } = await context.params;
  const id = Number(licenseId);
  if (!Number.isFinite(id) || id <= 0)
    return NextResponse.json({ error: "Purchase not found." }, { status: 404 });

  const license = await (db as Any).license.findUnique({
    where: { id },
    include: { product: { include: { category: true, author: true } } },
  });
  if (!license)
    return NextResponse.json({ error: "Purchase not found." }, { status: 404 });

  const user = await sessionUser(r).catch(() => null);
  const owner =
    user &&
    (license.userId === user.id ||
      license.customerEmail.toLowerCase() === user.email.toLowerCase());
  if (!owner && !isAdminRequest(r))
    return NextResponse.json(
      { error: "Sign in with the account that bought this product to download its package." },
      { status: user ? 403 : 401 },
    );
  if (license.status !== "ACTIVE" && !isAdminRequest(r))
    return NextResponse.json(
      { error: "This purchase is no longer active, so its package cannot be downloaded." },
      { status: 403 },
    );

  if (!license.product)
    return NextResponse.json(
      {
        error:
          "This product has been removed from the Marketplace catalog, so its package is no longer downloadable. Your API key remains in My Downloads and still verifies; contact support@townhall.software if you need help.",
      },
      { status: 410 },
    );
  if (license.product.downloadUrl && /^https:\/\//i.test(license.product.downloadUrl))
    return NextResponse.redirect(license.product.downloadUrl, 302);

  const { filename, body } = productPackageZip(license.product);
  return new NextResponse(new Uint8Array(body), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
