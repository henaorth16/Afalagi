import { beforeEach, describe, expect, it, vi } from "vitest";
import { memoryAdapter } from "better-auth/adapters/memory";
import { handleOAuthUserInfo } from "better-auth/oauth2";

type MemoryDb = {
  user: Record<string, unknown>[];
  session: Record<string, unknown>[];
  account: Record<string, unknown>[];
  verification: Record<string, unknown>[];
};

const db: MemoryDb = {
  user: [],
  session: [],
  account: [],
  verification: [],
};

vi.mock("@/lib/prisma", () => ({
  prisma: {},
}));

vi.mock("better-auth/adapters/prisma", () => ({
  prismaAdapter: () => memoryAdapter(db),
}));

describe("Google OAuth configuration and flows", () => {
  beforeEach(() => {
    db.user.length = 0;
    db.session.length = 0;
    db.account.length = 0;
    db.verification.length = 0;

    process.env.BETTER_AUTH_SECRET = "test-secret-at-least-32-characters-long";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";
    process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "test-google-client-secret";
    vi.resetModules();
  });

  it("configures Google OAuth, removes GitHub, and enables trusted account linking", async () => {
    const { auth } = await import("@/lib/auth");

    expect(auth.options.socialProviders).toHaveProperty("google");
    expect(auth.options.socialProviders).not.toHaveProperty("github");
    expect(auth.options.account?.accountLinking?.enabled).toBe(true);
    expect(auth.options.account?.accountLinking?.trustedProviders).toContain(
      "google"
    );
    expect(
      auth.options.account?.accountLinking?.requireLocalEmailVerified
    ).toBe(false);
  });

  it("initiates Google OAuth sign-in and rejects GitHub OAuth sign-in", async () => {
    const { auth } = await import("@/lib/auth");

    const googleRes = await auth.handler(
      new Request("http://localhost:3000/api/auth/sign-in/social", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          callbackURL: "/dashboard",
          errorCallbackURL: "/login",
        }),
      })
    );

    expect(googleRes.status).toBe(200);
    const googleData = (await googleRes.json()) as {
      url: string;
      redirect: boolean;
    };
    const authUrl = new URL(googleData.url);
    expect(authUrl.origin).toBe("https://accounts.google.com");
    expect(authUrl.pathname).toBe("/o/oauth2/v2/auth");
    expect(authUrl.searchParams.get("client_id")).toBe("test-google-client-id");
    expect(authUrl.searchParams.get("redirect_uri")).toBe(
      "http://localhost:3000/api/auth/callback/google"
    );
    expect(authUrl.searchParams.get("state")).toBeTruthy();

    const githubRes = await auth.handler(
      new Request("http://localhost:3000/api/auth/sign-in/social", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          provider: "github",
          callbackURL: "/dashboard",
        }),
      })
    );
    expect(githubRes.status).toBeGreaterThanOrEqual(400);
  });

  it("allows new users, repeat Google users, and existing unverified email/password users to sign in with Google", async () => {
    const { auth } = await import("@/lib/auth");
    const ctx = await auth.$context;

    // 1. Brand-new user via Google OAuth
    const newUserResult = await handleOAuthUserInfo(
      { context: ctx } as never,
      {
        userInfo: {
          id: "google-sub-new",
          email: "newuser@example.com",
          name: "New User",
          image: "https://example.com/avatar.png",
          emailVerified: true,
        },
        account: {
          providerId: "google",
          accountId: "google-sub-new",
          accessToken: "token-1",
        },
        callbackURL: "/dashboard",
      }
    );
    expect(newUserResult.error).toBeNull();
    expect(newUserResult.isRegister).toBe(true);
    expect(newUserResult.data?.user.email).toBe("newuser@example.com");
    expect(newUserResult.data?.user.emailVerified).toBe(true);

    // 2. Repeat sign-in by that registered Google user
    const returningGoogleResult = await handleOAuthUserInfo(
      { context: ctx } as never,
      {
        userInfo: {
          id: "google-sub-new",
          email: "newuser@example.com",
          name: "New User",
          emailVerified: true,
        },
        account: {
          providerId: "google",
          accountId: "google-sub-new",
          accessToken: "token-2",
        },
        callbackURL: "/dashboard",
      }
    );
    expect(returningGoogleResult.error).toBeNull();
    expect(returningGoogleResult.isRegister).toBe(false);
    expect(returningGoogleResult.data?.user.id).toBe(
      newUserResult.data?.user.id
    );

    // 3. Existing user registered with email & password (emailVerified: false)
    const signUpRes = await auth.handler(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Existing User",
          email: "existing@example.com",
          password: "password123",
        }),
      })
    );
    expect(signUpRes.status).toBe(200);
    const createdLocalUser = db.user.find(
      (u) => u.email === "existing@example.com"
    );
    expect(createdLocalUser?.emailVerified).toBe(false);

    const linkedLoginResult = await handleOAuthUserInfo(
      { context: ctx } as never,
      {
        userInfo: {
          id: "google-sub-existing",
          email: "existing@example.com",
          name: "Existing User",
          emailVerified: true,
        },
        account: {
          providerId: "google",
          accountId: "google-sub-existing",
          accessToken: "token-3",
        },
        callbackURL: "/dashboard",
      }
    );
    expect(linkedLoginResult.error).toBeNull();
    expect(linkedLoginResult.isRegister).toBe(false);
    expect(linkedLoginResult.data?.user.id).toBe(createdLocalUser?.id);
    expect(
      db.user.find((u) => u.id === createdLocalUser?.id)?.emailVerified
    ).toBe(true);
    expect(
      db.account.some(
        (a) =>
          a.userId === createdLocalUser?.id &&
          a.providerId === "google" &&
          a.accountId === "google-sub-existing"
      )
    ).toBe(true);
  });
});
