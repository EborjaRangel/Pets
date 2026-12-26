import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: "DUENO" | "ADMIN";
    };
  }

  interface User {
    role?: "DUENO" | "ADMIN";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "DUENO" | "ADMIN";
  }
}
