// Tests for listing, creating, updating and deleting partner organizations.
import { test, expect } from "@playwright/test";
import { bearer, loginDefaults, uniqueSuffix } from "./helpers/auth";

// Run the tests in order: later tests use the data created by earlier ones.
test.describe.configure({ mode: "serial" });

// /organizations: reading needs a login, all changes need an admin.
test.describe("/organizations", () => {
    let userToken: string;
    let adminToken: string;
    let countryCode: string;
    let createdId: number | undefined;
    const suffix = uniqueSuffix();

    // Log in and pick an existing country code for the test organization.
    test.beforeAll(async ({ request }) => {
        ({ userToken, adminToken } = await loginDefaults(request));

        const countries = await (await request.get("/countries", { headers: bearer(userToken) })).json();
        countryCode = countries.countries[0].code;
    });

    // Safety net: delete the test organization if a test failed before the delete test.
    test.afterAll(async ({ request }) => {
        if (createdId) {
            await request.delete(`/organizations/${createdId}`, { headers: bearer(adminToken) });
        }
    });

    // The list is not empty and each organization has the expected fields.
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

    // Without an Authorization header the API must answer 401.
    test("GET /organizations rejects a request without a token", async ({ request }) => {
        const response = await request.get("/organizations");
        expect(response.status()).toBe(401);
    });

    // A normal user must not be able to create organizations (403).
    test("POST /organizations rejects a non-admin user", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(userToken),
            data: { fi: "x", en: "x", countrycode: countryCode, addedmanually: true },
        });
        expect(response.status()).toBe(403);
    });

    // Creating without the required fields fails validation (422).
    test("POST /organizations rejects missing fields", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(adminToken),
            data: { fi: "only fi" },
        });
        expect(response.status()).toBe(422);
    });

    // addedmanually must be true or false, not text (422).
    test("POST /organizations rejects a non-boolean addedmanually", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(adminToken),
            data: { fi: "x", en: "x", countrycode: countryCode, addedmanually: "yes" },
        });
        expect(response.status()).toBe(422);
    });

    // The country code must match an existing country (422).
    test("POST /organizations rejects an unknown country code", async ({ request }) => {
        const response = await request.post("/organizations", {
            headers: bearer(adminToken),
            data: { fi: "x", en: "x", countrycode: "NO-SUCH-CODE", addedmanually: true },
        });
        expect(response.status()).toBe(422);
    });

    // Create a test organization and check that it shows up in the list.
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

    // A normal user must not be able to edit organizations (403).
    test("PATCH /organizations/:id rejects a non-admin user", async ({ request }) => {
        const response = await request.patch(`/organizations/${createdId}`, {
            headers: bearer(userToken),
            data: { en: "Hijacked" },
        });
        expect(response.status()).toBe(403);
    });

    // An id that is not a number is a bad request (400).
    test("PATCH /organizations/:id returns 400 for a non-numeric id", async ({ request }) => {
        const response = await request.patch("/organizations/abc", { headers: bearer(adminToken), data: {} });
        expect(response.status()).toBe(400);
    });

    // An id that does not exist gives 404.
    test("PATCH /organizations/:id returns 404 for an unknown id", async ({ request }) => {
        const response = await request.patch("/organizations/999999999", { headers: bearer(adminToken), data: {} });
        expect(response.status()).toBe(404);
    });

    // Updating also validates that addedmanually is a boolean (422).
    test("PATCH /organizations/:id rejects a non-boolean addedmanually", async ({ request }) => {
        const response = await request.patch(`/organizations/${createdId}`, {
            headers: bearer(adminToken),
            data: { addedmanually: "maybe" },
        });
        expect(response.status()).toBe(422);
    });

    // An admin can rename the test organization.
    test("PATCH /organizations/:id lets an admin update an organization", async ({ request }) => {
        const newName = `Test organization updated ${suffix}`;
        const response = await request.patch(`/organizations/${createdId}`, {
            headers: bearer(adminToken),
            data: { en: newName },
        });
        expect(response.status()).toBe(200);
        expect((await response.json()).organization.en).toBe(newName);
    });

    // A normal user must not be able to delete organizations (403).
    test("DELETE /organizations/:id rejects a non-admin user", async ({ request }) => {
        const response = await request.delete(`/organizations/${createdId}`, { headers: bearer(userToken) });
        expect(response.status()).toBe(403);
    });

    // An id that is not a number is a bad request (400).
    test("DELETE /organizations/:id returns 400 for a non-numeric id", async ({ request }) => {
        const response = await request.delete("/organizations/abc", { headers: bearer(adminToken) });
        expect(response.status()).toBe(400);
    });

    // An id that does not exist gives 404.
    test("DELETE /organizations/:id returns 404 for an unknown id", async ({ request }) => {
        const response = await request.delete("/organizations/999999999", { headers: bearer(adminToken) });
        expect(response.status()).toBe(404);
    });

    // An admin deletes the test organization and it disappears from the list.
    test("DELETE /organizations/:id lets an admin delete an organization", async ({ request }) => {
        const response = await request.delete(`/organizations/${createdId}`, { headers: bearer(adminToken) });
        expect(response.status()).toBe(200);

        const list = await (await request.get("/organizations", { headers: bearer(userToken) })).json();
        expect(list.organizations.some((o: { id: number }) => o.id === createdId)).toBe(false);
        createdId = undefined; // already removed, skip cleanup
    });
});
