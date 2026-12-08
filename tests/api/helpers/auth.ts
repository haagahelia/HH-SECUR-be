// Shared login and user helpers for the API tests.
import { APIRequestContext } from "@playwright/test";

// Login details of the default accounts, read from .env (with fallback values).
export const DEFAULT_USER = {
    username: process.env.DEFAULT_USER_USERNAME || "user",
    password: process.env.DEFAULT_USER_PASSWORD || "1234",
};

export const DEFAULT_ADMIN = {
    username: process.env.DEFAULT_ADMIN_USERNAME || "admin",
    password: process.env.DEFAULT_ADMIN_PASSWORD || "1234",
};

// Logs in and returns both the raw response and its JSON body.
export async function login(request: APIRequestContext, username: string, password: string) {
    const response = await request.post("/login", { data: { username, password } });
    const body = await response.json();
    return { response, body };
}

// Builds the Authorization header for a token.
export function bearer(token: string) {
    return { Authorization: `Bearer ${token}` };
}

/** Makes sure the default user and admin exist, logs both in and returns their tokens. */
export async function loginDefaults(request: APIRequestContext) {
    await request.get("/defaultuser");
    await request.get("/defaultadmin");

    const user = await login(request, DEFAULT_USER.username, DEFAULT_USER.password);
    const admin = await login(request, DEFAULT_ADMIN.username, DEFAULT_ADMIN.password);

    return { userToken: user.body.token as string, adminToken: admin.body.token as string };
}

/** Short unique suffix so parallel test files never collide on unique columns. */
export function uniqueSuffix() {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Creates a temporary user through the admin endpoint. Remember to delete it in afterAll. */
export async function createTempUser(request: APIRequestContext, adminToken: string, role = "user") {
    const suffix = uniqueSuffix();
    const credentials = {
        username: `pw_${suffix}`,
        email: `pw_${suffix}@example.com`,
        password: `Pw-${suffix}`,
        role,
    };
    const response = await request.post("/users", { headers: bearer(adminToken), data: credentials });
    const body = await response.json();
    return { response, body, credentials, id: body.user?.id as number | undefined };
}
