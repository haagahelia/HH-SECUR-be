import { test, expect } from "@playwright/test";
import { bearer, loginDefaults, uniqueSuffix } from "./helpers/auth";

test.describe.configure({ mode: "serial" });

test.describe("/countries", () => {
    let userToken: string;
    let adminToken: string;
    let createdId: number | undefined;
    let createdCode: string;
    const suffix = uniqueSuffix();

    // Every field is required and must be truthy, so 0 is not a valid value here.
    const newCountry = {
        code: `T${suffix.slice(-5)}`,
        fi: `Testimaa ${suffix}`,
        en: `Testland ${suffix}`,
        datayear: 2024,
        corruption: 50.5,
        security: 2,
        academicfreedom: 0.5,
        politicalstability: 1.5,
        development: 2,
        gdpr: 1,
        sanctions: 1,
        ruleoflaw: 0.5,
    };

    test.beforeAll(async ({ request }) => {
        ({ userToken, adminToken } = await loginDefaults(request));
        createdCode = newCountry.code;
    });

    test.afterAll(async ({ request }) => {
        if (createdId) {
            await request.delete(`/countries/${createdId}`, { headers: bearer(adminToken) });
        }
    });

    test("GET /countries lists countries with their risk data", async ({ request }) => {
        const response = await request.get("/countries", { headers: bearer(userToken) });
        expect(response.status()).toBe(200);

        const { countries } = await response.json();
        expect(countries.length).toBeGreaterThan(0);
        expect(countries[0]).toEqual(
            expect.objectContaining({
                id: expect.anything(),
                code: expect.any(String),
                fi: expect.any(String),
                en: expect.any(String),
                dataYear: expect.anything(),
                corruption: expect.anything(),
                security: expect.anything(),
                academicFreedom: expect.anything(),
                politicalStability: expect.anything(),
                development: expect.anything(),
                gdpr: expect.anything(),
                sanctions: expect.anything(),
                ruleOfLaw: expect.anything(),
            }),
        );
    });

    test("GET /countries rejects a request without a token", async ({ request }) => {
        const response = await request.get("/countries");
        expect(response.status()).toBe(401);
    });

    test("GET /countries/:code returns a single country", async ({ request }) => {
        const list = await (await request.get("/countries", { headers: bearer(userToken) })).json();
        const { code, en } = list.countries[0];

        const response = await request.get(`/countries/${code}`, { headers: bearer(userToken) });
        expect(response.status()).toBe(200);
        expect(await response.json()).toMatchObject({ code, en });
    });

    test("GET /countries/:code returns 404 for an unknown code", async ({ request }) => {
        const response = await request.get("/countries/NO-SUCH-CODE", { headers: bearer(userToken) });
        expect(response.status()).toBe(404);
    });

    test("POST /countries rejects a request with missing fields", async ({ request }) => {
        const response = await request.post("/countries", {
            headers: bearer(userToken),
            data: { code: "XX" },
        });
        expect(response.status()).toBe(422);
    });

    test("POST /countries rejects a request without a token", async ({ request }) => {
        const response = await request.post("/countries", { data: newCountry });
        expect(response.status()).toBe(401);
    });

    test("POST /countries creates a country", async ({ request }) => {
        const response = await request.post("/countries", { headers: bearer(userToken), data: newCountry });
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.country).toMatchObject({ code: newCountry.code, fi: newCountry.fi, en: newCountry.en });
        createdId = body.country.id;

        const fetched = await request.get(`/countries/${createdCode}`, { headers: bearer(userToken) });
        expect(fetched.status()).toBe(200);
    });

    test("PATCH /countries/:id rejects a non-admin user", async ({ request }) => {
        const response = await request.patch(`/countries/${createdId}`, {
            headers: bearer(userToken),
            data: { en: "Hijacked" },
        });
        expect(response.status()).toBe(403);
    });

    test("PATCH /countries/:id returns 400 for a non-numeric id", async ({ request }) => {
        const response = await request.patch("/countries/abc", { headers: bearer(adminToken), data: {} });
        expect(response.status()).toBe(400);
    });

    test("PATCH /countries/:id returns 404 for an unknown id", async ({ request }) => {
        const response = await request.patch("/countries/999999999", { headers: bearer(adminToken), data: {} });
        expect(response.status()).toBe(404);
    });

    test("PATCH /countries/:id lets an admin update a country", async ({ request }) => {
        const newName = `Testland updated ${suffix}`;
        const response = await request.patch(`/countries/${createdId}`, {
            headers: bearer(adminToken),
            data: { en: newName },
        });
        expect(response.status()).toBe(200);
        expect((await response.json()).country.en).toBe(newName);
    });

    test("DELETE /countries/:id rejects a non-admin user", async ({ request }) => {
        const response = await request.delete(`/countries/${createdId}`, { headers: bearer(userToken) });
        expect(response.status()).toBe(403);
    });

    test("DELETE /countries/:id returns 400 for a non-numeric id", async ({ request }) => {
        const response = await request.delete("/countries/abc", { headers: bearer(adminToken) });
        expect(response.status()).toBe(400);
    });

    test("DELETE /countries/:id returns 404 for an unknown id", async ({ request }) => {
        const response = await request.delete("/countries/999999999", { headers: bearer(adminToken) });
        expect(response.status()).toBe(404);
    });

    test("DELETE /countries/:id lets an admin delete a country", async ({ request }) => {
        const response = await request.delete(`/countries/${createdId}`, { headers: bearer(adminToken) });
        expect(response.status()).toBe(200);

        const after = await request.get(`/countries/${createdCode}`, { headers: bearer(userToken) });
        expect(after.status()).toBe(404);
        createdId = undefined; // already removed, skip cleanup
    });
});
