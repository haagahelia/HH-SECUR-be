// Tests for logging in and getting a token.
import { test, expect } from "@playwright/test";
import { DEFAULT_USER } from "./helpers/auth";

// POST /login: checks both a successful login and the rejected cases.
test.describe("POST /login", () => {
    // Make sure the default user exists before trying to log in.
    test.beforeAll(async ({ request }) => {
        await request.get("/defaultuser");
    });

    // Correct credentials return 200, the username, the role and a token.
    test("logs in with valid default user credentials", async ({ request }) => {
        const response = await request.post("/login", { data: DEFAULT_USER });
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.message).toBe("Login successful");
        expect(body.username).toBe(DEFAULT_USER.username);
        expect(body.role).toBe("user");
        expect(typeof body.token).toBe("string");
    });

    // A request without username and password is a bad request (400).
    test("rejects a request with missing credentials", async ({ request }) => {
        const response = await request.post("/login", { data: {} });
        expect(response.status()).toBe(400);
    });

    // A wrong password is rejected with 401.
    test("rejects an invalid password", async ({ request }) => {
        const response = await request.post("/login", {
            data: { username: DEFAULT_USER.username, password: "wrong-password" },
        });
        expect(response.status()).toBe(401);
    });

    // An unknown username is rejected with 401, the same as a wrong password.
    test("rejects an unknown username", async ({ request }) => {
        const response = await request.post("/login", {
            data: { username: "no-such-user", password: "whatever" },
        });
        expect(response.status()).toBe(401);
    });
});
