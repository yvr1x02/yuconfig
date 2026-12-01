import { NextResponse, type NextRequest } from "next/server";
import { resolveRoute } from "@/lib/routing";

export function proxy(request: NextRequest) {
  const route = resolveRoute(
    request.headers.get("host") ?? "",
    request.nextUrl.pathname,
    process.env.ROOT_DOMAIN ?? "localhost",
  );
  if (route.kind === "platform") return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = route.pathname;
  return route.kind === "rewrite" ? NextResponse.rewrite(url) : NextResponse.redirect(url, 308);
}

export const config = {
  // Everything except Next internals and static files (robots.txt and sitemap.xml are routed per site).
  matcher: [
    "/((?!_next/|api/|demo/|uploads/|favicon\\.ico|icon\\.svg|.*\\.(?:svg|png|jpg|jpeg|webp|avif|gif|ico|css|js|woff2?)$).*)",
  ],
};
