import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getAuthSecret } from "@/lib/auth-secret";
import {
  type AppPermission,
  hasPermission,
  isStaffRole,
  ROLE_PERMISSIONS_MAP,
} from "@/lib/permissions";
import type { SessionUser } from "@/types";
import type { UserRole } from "@/generated/prisma/enums";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 jours
  },
  pages: {
    signIn: "/connexion",
    error: "/connexion",
  },
  providers: [
    CredentialsProvider({
      name: "Identifiants",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({
          where: { email },
          include: {
            clientProfile: { select: { id: true } },
            roleDefinition: {
              include: {
                permissions: {
                  include: { permission: { select: { code: true } } },
                },
              },
            },
          },
        });

        if (!user || !user.password || !user.isActive) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
          return null;
        }

        const dbPermissions =
          user.roleDefinition?.permissions.map((rp) => rp.permission.code) ?? [];
        const permissions =
          dbPermissions.length > 0
            ? dbPermissions
            : ROLE_PERMISSIONS_MAP[user.role] ?? [];

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          clientProfileId: user.clientProfile?.id ?? null,
          permissions,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.role = user.role;
        token.clientProfileId = user.clientProfileId;
        token.permissions = user.permissions;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
        session.user.role = token.role as UserRole;
        session.user.clientProfileId = token.clientProfileId ?? null;
        session.user.permissions = token.permissions ?? [];
      }
      return session;
    },
  },
  secret: getAuthSecret(),
};

export async function getAuthSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getAuthSession();
  if (!session?.user?.id) return null;

  // Verify user is still active in DB
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      clientProfile: { select: { id: true } },
      roleDefinition: {
        include: {
          permissions: {
            include: { permission: { select: { code: true } } },
          },
        },
      },
    },
  });

  if (!dbUser || !dbUser.isActive) return null;

  const dbPermissions =
    dbUser.roleDefinition?.permissions.map((rp) => rp.permission.code) ?? [];
  const permissions =
    dbPermissions.length > 0
      ? dbPermissions
      : ROLE_PERMISSIONS_MAP[dbUser.role] ?? [];

  return {
    id: dbUser.id,
    email: dbUser.email,
    firstName: dbUser.firstName,
    lastName: dbUser.lastName,
    role: dbUser.role,
    clientProfileId: dbUser.clientProfile?.id ?? null,
    permissions,
  };
}

export async function requireStaffPermission(
  permission?: AppPermission
): Promise<
  | { user: SessionUser; error: null }
  | { user: null; error: Response }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: Response.json({ error: "Authentification requise" }, { status: 401 }),
    };
  }
  if (!isStaffRole(user.role)) {
    return {
      user: null,
      error: Response.json({ error: "Accès réservé à l'administration" }, { status: 403 }),
    };
  }
  if (permission && !hasPermission(user.role, permission, user.permissions)) {
    return {
      user: null,
      error: Response.json(
        { error: "Permissions insuffisantes pour cette opération" },
        { status: 403 }
      ),
    };
  }
  return { user, error: null };
}
