import { NextRequest, NextResponse } from "next/server";
import { hasDatabase } from "@/lib/db";
import { publicUser, sessionUser } from "@/lib/auth";
import { INSTALL_STEPS, purchasesForUser } from "@/lib/licensing";

export const dynamic = "force-dynamic";

// Client control panel data: the signed-in buyer's purchases, API keys
// (shown on screen to copy) and package downloads. Guest purchases
// made with the same e-mail are claimed onto the account here.
export async function GET(r: NextRequest) {
  if (!hasDatabase())
    return NextResponse.json({
      mode: "demo",
      user: null,
      purchases: [],
      instructions: INSTALL_STEPS,
      message:
        "Demo mode: no database is configured, so there are no server purchases or API keys to show. Configure DATABASE_URL and sign in to see My Downloads.",
    });
  const user = await sessionUser(r).catch(() => null);
  if (!user)
    return NextResponse.json(
      { mode: "mysql", user: null, purchases: [], loginRequired: true, instructions: INSTALL_STEPS },
      { status: 401 },
    );
  const purchases = await purchasesForUser(user);
  return NextResponse.json({
    mode: "mysql",
    user: publicUser(user),
    purchases,
    instructions: INSTALL_STEPS,
  });
}
