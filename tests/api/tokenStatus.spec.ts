// Tests for the authentication check that protects the API.
import { test, expect } from "@playwright/test";
import { DEFAULT_USER, login } from "./helpers/auth";

// GET /tokenstatus: any logged-in user with a valid token is accepted.
test.describe("GET /tokenstatus", () => {
    let token: string;

    // Log in once and reuse the token in the tests below.
    test.beforeAll(async ({ request }) => {
        await request.get("/defaultuser");
        const { body } = await login(request, DEFAULT_USER.username, DEFAULT_USER.password);
        token = body.token;
    });

    // A valid "Bearer <token>" header is accepted.
    test("accepts a valid bearer token", async ({ request }) => {
        const response = await request.get("/tokenstatus", {
            headers: { Authorization: `Bearer ${token}` },
        });
        expect(response.status()).toBe(200);
        expect(await response.json()).toEqual({ token: "accepted" });
    });

    // Without an Authorization header the API must answer 401.
    test("rejects a missing authorization header", async ({ request }) => {
        const response = await request.get("/tokenstatus");
        expect(response.status()).toBe(401);
    });

    // The header must use the "Bearer" scheme, otherwise 401.
    test("rejects a malformed authorization header", async ({ request }) => {
        const response = await request.get("/tokenstatus", {
            headers: { Authorization: "Token abc" },
        });
        expect(response.status()).toBe(401);
    });

    // A token that cannot be verified is rejected with 401.
    test("rejects an invalid token", async ({ request }) => {
        const response = await request.get("/tokenstatus", {
            headers: { Authorization: "Bearer invalid.token.value" },
        });
        expect(response.status()).toBe(401);
    });
});
