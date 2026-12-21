import { runRequest } from "@/lib/api/networking";
import { UserOrderLinkingAction, UserOrderLinkingData } from "@/lib/api/user";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

export const ERROR_COOKIE_NAME = "link_error";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;

  const code = params.get("c")?.trim();
  const secret = params.get("s")?.trim();

  if (!code || !secret) {
    notFound();
  }

  const response = new NextResponse(null, {
    status: 303,
    headers: {
      Location: "/reservation",
    },
  });
  try {
    const userOrderLinkData: UserOrderLinkingData = {
      orderCode: code,
      orderSecret: secret,
    };
    await runRequest({
      action: new UserOrderLinkingAction(),
      body: userOrderLinkData,
      cookieStore: await cookies(),
    });
  } catch (error) {
    response.cookies.set(ERROR_COOKIE_NAME, JSON.stringify(error), {
      httpOnly: true,
      sameSite: "lax",
      path: "/reservation",
      maxAge: 20,
    });
  }

  return response;
}
