import { test, expect } from "@playwright/test";
import { bearer, createTempUser, DEFAULT_USER, loginDefaults, login } from "./helpers/auth";

test.describe.configure({ mode: "serial" });

test.describe("/users", () => {
    let userToken: string;
    let adminToken: string;
    let tempUserId: number | undefined;
    let tempCredentials: { username: string; email: string; password: string; role: string };

    test.beforeAll(async ({ request }) => {
        ({ userToken, adminToken } = await loginDefaults(request));
    });

    test.afterAll(async ({ request }) => {
        if (tempUserId) {
            await request.delete(`/users/${tempUserId}`, { headers: bearer(adminToken) });
        }
    });

    test.describe("GET /users", () => {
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

        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get("/users");
            expect(response.status()).toBe(401);
        });
    });

    test.describe("POST /users", () => {
        test("rejects a non-admin user", async ({ request }) => {
            const response = await request.post("/users", {
                headers: bearer(userToken),
                data: { username: "nope", email: "nope@example.com", password: "nope", role: "user" },
            });
            expect(response.status()).toBe(403);
        });

        test("rejects a request without a token", async ({ request }) => {
            const response = await request.post("/users", { data: {} });
            expect(response.status()).toBe(401);
        });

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

    test.describe("GET /users/:id", () => {
        test("returns an existing user without the password hash", async ({ request }) => {
            const response = await request.get(`/users/${tempUserId}`, { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const { user } = await response.json();
            expect(user.username).toBe(tempCredentials.username);
            expect(user).not.toHaveProperty("password_hash");
        });

        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.get("/users/abc", { headers: bearer(userToken) });
            expect(response.status()).toBe(400);
        });

        test("returns 404 for an unknown id", async ({ request }) => {
            const response = await request.get("/users/999999999", { headers: bearer(userToken) });
            expect(response.status()).toBe(404);
        });

        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get(`/users/${tempUserId}`);
            expect(response.status()).toBe(401);
        });
    });

    test.describe("PATCH /users/:id", () => {
        test("rejects a non-admin user", async ({ request }) => {
            const response = await request.patch(`/users/${tempUserId}`, {
                headers: bearer(userToken),
                data: { username: "hijacked" },
            });
            expect(response.status()).toBe(403);
        });

        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.patch("/users/abc", { headers: bearer(adminToken), data: {} });
            expect(response.status()).toBe(400);
        });

        test("returns 404 for an unknown id", async ({ request }) => {
            const response = await request.patch("/users/999999999", { headers: bearer(adminToken), data: {} });
            expect(response.status()).toBe(404);
        });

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

    test.describe("DELETE /users/:id", () => {
        test("rejects a non-admin user", async ({ request }) => {
            const response = await request.delete(`/users/${tempUserId}`, { headers: bearer(userToken) });
            expect(response.status()).toBe(403);
        });

        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.delete("/users/abc", { headers: bearer(adminToken) });
            expect(response.status()).toBe(400);
        });

        test("returns 404 for an unknown id", async ({ request }) => {
            const response = await request.delete("/users/999999999", { headers: bearer(adminToken) });
            expect(response.status()).toBe(404);
        });

        test("lets an admin delete a user", async ({ request }) => {
            const response = await request.delete(`/users/${tempUserId}`, { headers: bearer(adminToken) });
            expect(response.status()).toBe(200);

            const after = await request.get(`/users/${tempUserId}`, { headers: bearer(adminToken) });
            expect(after.status()).toBe(404);
            tempUserId = undefined; // already removed, skip cleanup
        });
    });
});
