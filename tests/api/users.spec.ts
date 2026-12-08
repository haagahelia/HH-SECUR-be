// Tests for user management.
import { test, expect } from "@playwright/test";
import { bearer, createTempUser, DEFAULT_USER, loginDefaults, login } from "./helpers/auth";

// Run the tests in order: later tests use the data created by earlier ones.
test.describe.configure({ mode: "serial" });

// /users: reading needs a login, creating, updating and deleting need an admin.
test.describe("/users", () => {
    let userToken: string;
    let adminToken: string;
    let tempUserId: number | undefined;
    let tempCredentials: { username: string; email: string; password: string; role: string };

    // Log in once as both the default user and the default admin and keep their tokens.
    test.beforeAll(async ({ request }) => {
        ({ userToken, adminToken } = await loginDefaults(request));
    });

    // Safety net: delete the temporary user if a test failed before the delete test.
    test.afterAll(async ({ request }) => {
        if (tempUserId) {
            await request.delete(`/users/${tempUserId}`, { headers: bearer(adminToken) });
        }
    });

    // GET /users: list all users.
    test.describe("GET /users", () => {
        // Password hashes must never be included in the response.
        test("lists users without password hashes", async ({ request }) => {
            const response = await request.get("/users", { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const { users } = await response.json();
            expect(Array.isArray(users)).toBeTruthy();
            expect(users.map((u: { username: string }) => u.username)).toContain(DEFAULT_USER.username);
            for (const user of users) {
                expect(user).not.toHaveProperty("password_hash");
            }
        });

        // Without an Authorization header the API must answer 401.
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get("/users");
            expect(response.status()).toBe(401);
        });
    });

    // POST /users: create a user.
    test.describe("POST /users", () => {
        // A normal user must not be able to create users (403).
        test("rejects a non-admin user", async ({ request }) => {
            const response = await request.post("/users", {
                headers: bearer(userToken),
                data: { username: "nope", email: "nope@example.com", password: "nope", role: "user" },
            });
            expect(response.status()).toBe(403);
        });

        // Without an Authorization header the API must answer 401.
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.post("/users", { data: {} });
            expect(response.status()).toBe(401);
        });

        // Create a temporary user and prove that it works by logging in with it.
        test("lets an admin create a user who can then log in", async ({ request }) => {
            const created = await createTempUser(request, adminToken);
            tempUserId = created.id;
            tempCredentials = created.credentials;

            expect(created.response.status()).toBe(200);
            expect(created.body.user).toMatchObject({
                username: tempCredentials.username,
                email: tempCredentials.email,
                role: "user",
            });
            expect(created.body.user).not.toHaveProperty("password_hash");

            const { response, body } = await login(request, tempCredentials.username, tempCredentials.password);
            expect(response.status()).toBe(200);
            expect(body.role).toBe("user");
        });
    });

    // GET /users/:id: fetch one user.
    test.describe("GET /users/:id", () => {
        // The temporary user is returned without its password hash.
        test("returns an existing user without the password hash", async ({ request }) => {
            const response = await request.get(`/users/${tempUserId}`, { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const { user } = await response.json();
            expect(user.username).toBe(tempCredentials.username);
            expect(user).not.toHaveProperty("password_hash");
        });

        // An id that is not a number is a bad request (400).
        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.get("/users/abc", { headers: bearer(userToken) });
            expect(response.status()).toBe(400);
        });

        // An id that does not exist gives 404.
        test("returns 404 for an unknown id", async ({ request }) => {
            const response = await request.get("/users/999999999", { headers: bearer(userToken) });
            expect(response.status()).toBe(404);
        });

        // Without an Authorization header the API must answer 401.
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get(`/users/${tempUserId}`);
            expect(response.status()).toBe(401);
        });
    });

    // PATCH /users/:id: update a user.
    test.describe("PATCH /users/:id", () => {
        // A normal user must not be able to edit users (403).
        test("rejects a non-admin user", async ({ request }) => {
            const response = await request.patch(`/users/${tempUserId}`, {
                headers: bearer(userToken),
                data: { username: "hijacked" },
            });
            expect(response.status()).toBe(403);
        });

        // An id that is not a number is a bad request (400).
        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.patch("/users/abc", { headers: bearer(adminToken), data: {} });
            expect(response.status()).toBe(400);
        });

        // An id that does not exist gives 404.
        test("returns 404 for an unknown id", async ({ request }) => {
            const response = await request.patch("/users/999999999", { headers: bearer(adminToken), data: {} });
            expect(response.status()).toBe(404);
        });

        // All fields are sent. The password hash is a dummy value, so this user is not logged in again.
        test("lets an admin update a user", async ({ request }) => {
            const newUsername = `${tempCredentials.username}_upd`;
            const response = await request.patch(`/users/${tempUserId}`, {
                headers: bearer(adminToken),
                data: {
                    username: newUsername,
                    email: tempCredentials.email,
                    role: tempCredentials.role,
                    password_hash: "$2b$10$placeholderplaceholderplaceholderplaceholderplaceholde",
                },
            });
            expect(response.status()).toBe(200);

            const body = await response.json();
            expect(body.user.username).toBe(newUsername);
            expect(body.user).not.toHaveProperty("password_hash");
        });
    });

    // DELETE /users/:id: remove a user.
    test.describe("DELETE /users/:id", () => {
        // A normal user must not be able to delete users (403).
        test("rejects a non-admin user", async ({ request }) => {
            const response = await request.delete(`/users/${tempUserId}`, { headers: bearer(userToken) });
            expect(response.status()).toBe(403);
        });

        // An id that is not a number is a bad request (400).
        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.delete("/users/abc", { headers: bearer(adminToken) });
            expect(response.status()).toBe(400);
        });

        // An id that does not exist gives 404.
        test("returns 404 for an unknown id", async ({ request }) => {
            const response = await request.delete("/users/999999999", { headers: bearer(adminToken) });
            expect(response.status()).toBe(404);
        });

        // An admin deletes the temporary user, after which it is no longer found.
        test("lets an admin delete a user", async ({ request }) => {
            const response = await request.delete(`/users/${tempUserId}`, { headers: bearer(adminToken) });
            expect(response.status()).toBe(200);

            const after = await request.get(`/users/${tempUserId}`, { headers: bearer(adminToken) });
            expect(after.status()).toBe(404);
            tempUserId = undefined; // already removed, skip cleanup
        });
    });
});
