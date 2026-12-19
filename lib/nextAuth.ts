import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import GithubProvider from "next-auth/providers/github";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: {
          label: "Username",
          type: "text",
          placeholder: "Enter Your Username",
        },
        password: {
          label: "Password",
          type: "Text",
          placeholder: "Enter Your Password",
        },
      },
      async authorize(Credentials) {
        if (!Credentials?.username || !Credentials.password) {
          throw new Error("Missing Username Or Password");
        }
        try {
          const loginUser = await prisma.user.findFirst({
            where: {
              name: Credentials.username,
            },
          });

          if (!loginUser) {
            throw new Error("User Not Exist. Please Register First");
          }

          if (typeof loginUser.password !== "string" || !loginUser.password) {
            throw new Error("User Not Exist. Please Register First");
          }

          const checkPassword = await bcrypt.compare(
            Credentials.password,
            loginUser.password,
          );

          if (!checkPassword) {
            throw new Error("Password is incorrect");
          }

          return {
            id: String(loginUser.id),
            email: loginUser.email,
            name: loginUser.name,
          };
        } catch (error) {
          throw error;
        }
      },
    }),
    GithubProvider({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
      }

      if (account?.provider === "github") {
        if (typeof user?.email !== "string" || typeof user?.name !== "string") {
          throw new Error("Github Value is not String");
        }

        const existingUser = await prisma.user.findUnique({
          where: {
            email: user.email,
          },
        });

        const dbUser = existingUser
          ? existingUser
          : await prisma.user.create({
              data: {
                name: user.name,
                email: user.email,
                password: null,
                provider: "github",
              },
            });

        token.id = dbUser.id;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  events: {
    async signOut({ token }) {
      if (token?.id) {
        await prisma.user.update({
          where: {
            id: Number(token.id),
          },
          data: {
            isEmailVerified: false,
          },
        });
      }
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.AUTH_SECRET,
};
