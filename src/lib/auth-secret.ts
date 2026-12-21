/**
 * Resolves a consistent NextAuth secret across both API routes (authOptions)
 * and Next.js proxy/middleware, even if NEXTAUTH_SECRET is omitted in hosting env.
 */
export function getAuthSecret(): string {
  return (
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    `eaytrans-${process.env.DATABASE_URL || "exportation-plateforme"}-jwt-key`
  );
}
