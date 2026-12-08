// Tests for the helper endpoint that creates or resets the default user account.
import { test, expect } from "@playwright/test";
import { DEFAULT_USER } from "./helpers/auth";

// GET /defaultuser: seeds the normal user account that other tests log in with.
test.describe("GET /defaultuser", () => {
    // The first call either creates the user or resets it; both are fine.
    test("creates or resets the default user", async ({ request }) => {
        const response = await request.get("/defaultuser");
        expect(response.ok()).toBeTruthy();

        const body = await response.json();
        expect(["User created successfully", "User reset to default values"]).toContain(body.message);
        expect(body.User).toMatchObject({
            username: DEFAULT_USER.username,
            role: "user",
        });
    });

    // Calling it twice must not create a duplicate: the second call only resets.
    test("is idempotent when called again", async ({ request }) => {
        await request.get("/defaultuser");
        const response = await request.get("/defaultuser");

        expect(response.ok()).toBeTruthy();
        const body = await response.json();
        expect(body.message).toBe("User reset to default values");
    });
});
