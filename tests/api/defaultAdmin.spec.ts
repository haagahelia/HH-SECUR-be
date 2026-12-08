// Tests for the helper endpoint that creates or resets the default admin account.
import { test, expect } from "@playwright/test";
import { DEFAULT_ADMIN } from "./helpers/auth";

// GET /defaultadmin: seeds the admin account that other tests log in with.
test.describe("GET /defaultadmin", () => {
    // The first call either creates the admin or resets it; both are fine.
    test("creates or resets the default admin", async ({ request }) => {
        const response = await request.get("/defaultadmin");
        expect(response.ok()).toBeTruthy();

        const body = await response.json();
        expect(["User created successfully", "User reset to default values"]).toContain(body.message);
        expect(body.User).toMatchObject({
            username: DEFAULT_ADMIN.username,
            role: "admin",
        });
    });

    // Calling it twice must not create a duplicate: the second call only resets.
    test("is idempotent when called again", async ({ request }) => {
        await request.get("/defaultadmin");
        const response = await request.get("/defaultadmin");

        expect(response.ok()).toBeTruthy();
        const body = await response.json();
        expect(body.message).toBe("User reset to default values");
    });
});
