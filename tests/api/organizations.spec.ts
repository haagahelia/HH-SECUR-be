import { test, expect } from "@playwright/test";
import { bearer, loginDefaults, uniqueSuffix } from "./helpers/auth";

test.describe.configure({ mode: "serial" });

test.describe("/organizations", () => {
    let userToken: string;
    let adminToken: string;
    let countryCode: string;
    let createdId: number | undefined;
    const suffix = uniqueSuffix();

    test.beforeAll(async ({ request }) => {
        ({ userToken, adminToken } = await loginDefaults(request));

        const countries = await (await request.get("/countries", { headers: bearer(userToken) })).json();
        countryCode = countries.countries[0].code;
    });

    test.afterAll(async ({ request }) => {
        if (createdId) {
            await request.delete(`/organizations/${createdId}`, { headers: bearer(adminToken) });
        }
    });

    test("GET /organizations lists organizations", async ({ request }) => {
        const response = await request.get("/organizations", { headers: bearer(userToken) });
        expect(response.status()).toBe(200);

        const { organizations } = await response.json();
        expect(organizations.length).toBeGreaterThan(0);
        expect(organizations[0]).toEqual(
            expect.objectContaining({
                id: expect.anything(),
                name: expect.objectContaining({ fi: expect.any(String), en: expect.any(String) }),
                countryId: expect.any(String),
                manuallyAdded: expect.any(Boolean),
            }),
        );
    });

    test("GET /organizations rejects a request without a token", async ({ request }) => {
        const response = await request.get("/organizations");
        expect(response.status()).toBe(401);
    });

    test("POST /organizations rejects a non-admin user", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(userToken),
            data: { fi: "x", en: "x", countrycode: countryCode, addedmanually: true },
        });
        expect(response.status()).toBe(403);
    });

    test("POST /organizations rejects missing fields", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(adminToken),
            data: { fi: "only fi" },
        });
        expect(response.status()).toBe(422);
    });

    test("POST /organizations rejects a non-boolean addedmanually", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(adminToken),
            data: { fi: "x", en: "x", countrycode: countryCode, addedmanually: "yes" },
        });
        expect(response.status()).toBe(422);
    });

    test("POST /organizations rejects an unknown country code", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(adminToken),
            data: { fi: "x", en: "x", countrycode: "NO-SUCH-CODE", addedmanually: true },
        });
        expect(response.status()).toBe(422);
    });

    test("POST /organizations lets an admin create an organization", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(adminToken),
            data: {
                fi: `Testiorganisaatio ${suffix}`,
                en: `Test organization ${suffix}`,
                countrycode: countryCode,
                addedmanually: true,
            },
        });
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.organization).toMatchObject({ en: `Test organization ${suffix}`, country_code: countryCode });
        createdId = body.organization.id;

        const list = await (await request.get("/organizations", { headers: bearer(userToken) })).json();
        const found = list.organizations.find((o: { id: number }) => o.id === createdId);
        expect(found).toBeTruthy();
        expect(found.manuallyAdded).toBe(true);
    });

    test("PATCH /organizations/:id rejects a non-admin user", async ({ request }) => {
        const response = await request.patch(`/organizations/${createdId}`, {
            headers: bearer(userToken),
            data: { en: "Hijacked" },
        });
        expect(response.status()).toBe(403);
    });

    test("PATCH /organizations/:id returns 400 for a non-numeric id", async ({ request }) => {
        const response = await request.patch("/organizations/abc", { headers: bearer(adminToken), data: {} });
        expect(response.status()).toBe(400);
    });

    test("PATCH /organizations/:id returns 404 for an unknown id", async ({ request }) => {
        const response = await request.patch("/organizations/999999999", { headers: bearer(adminToken), data: {} });
        expect(response.status()).toBe(404);
    });

    test("PATCH /organizations/:id rejects a non-boolean addedmanually", async ({ request }) => {
        const response = await request.patch(`/organizations/${createdId}`, {
            headers: bearer(adminToken),
            data: { addedmanually: "maybe" },
        });
        expect(response.status()).toBe(422);
    });

    test("PATCH /organizations/:id lets an admin update an organization", async ({ request }) => {
        const newName = `Test organization updated ${suffix}`;
        const response = await request.patch(`/organizations/${createdId}`, {
            headers: bearer(adminToken),
            data: { en: newName },
        });
        expect(response.status()).toBe(200);
        expect((await response.json()).organization.en).toBe(newName);
    });

    test("DELETE /organizations/:id rejects a non-admin user", async ({ request }) => {
        const response = await request.delete(`/organizations/${createdId}`, { headers: bearer(userToken) });
        expect(response.status()).toBe(403);
    });

    test("DELETE /organizations/:id returns 400 for a non-numeric id", async ({ request }) => {
        const response = await request.delete("/organizations/abc", { headers: bearer(adminToken) });
        expect(response.status()).toBe(400);
    });

    test("DELETE /organizations/:id returns 404 for an unknown id", async ({ request }) => {
        const response = await request.delete("/organizations/999999999", { headers: bearer(adminToken) });
        expect(response.status()).toBe(404);
    });

    test("DELETE /organizations/:id lets an admin delete an organization", async ({ request }) => {
        const response = await request.delete(`/organizations/${createdId}`, { headers: bearer(adminToken) });
        expect(response.status()).toBe(200);

        const list = await (await request.get("/organizations", { headers: bearer(userToken) })).json();
        expect(list.organizations.some((o: { id: number }) => o.id === createdId)).toBe(false);
        createdId = undefined; // already removed, skip cleanup
    });
});
