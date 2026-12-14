import { next } from "@vercel/edge";

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico).*)",
  ],
};

export default function middleware() {
  return next();
}
