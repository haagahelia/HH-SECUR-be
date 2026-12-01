import { test, expect } from "@playwright/test";
import { bearer, createTempUser, DEFAULT_USER, loginDefaults, login } from "./helpers/auth";
import { buildReportPayload } from "./helpers/reports";

test.describe.configure({ mode: "serial" });

test.describe("reports", () => {
    let userToken: string;
    let adminToken: string;
    let otherUserToken: string;
    let otherUserId: number | undefined;
    let reportId: number | undefined;
    let payload: Record<string, unknown>;
    let statusCodes: string[];

    test.beforeAll(async ({ request }) => {
        ({ userToken, adminToken } = await loginDefaults(request));

        // A second, non-admin user who does not own the report under test.
        const other = await createTempUser(request, adminToken);
        otherUserId = other.id;
        const { body } = await login(request, other.credentials.username, other.credentials.password);
        otherUserToken = body.token;

        payload = await buildReportPayload(request, userToken, {
            ownerusername: DEFAULT_USER.username,
            creatorusername: DEFAULT_USER.username,
        });

        const statuses = await (await request.get("/reportstatusoptions", { headers: bearer(userToken) })).json();
        statusCodes = statuses.statuses.map((s: { code: string }) => s.code);
    });

    test.afterAll(async ({ request }) => {
        if (reportId) {
            await request.delete(`/reports/${reportId}`, { headers: bearer(adminToken) });
        }
        if (otherUserId) {
            await request.delete(`/users/${otherUserId}`, { headers: bearer(adminToken) });
        }
    });

    test.describe("POST /calculaterisk", () => {
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.post("/calculaterisk", { data: payload });
            expect(response.status()).toBe(401);
        });

        test("lists the missing fields", async ({ request }) => {
            const response = await request.post("/calculaterisk", { headers: bearer(userToken), data: {} });
            expect(response.status()).toBe(422);

            const body = await response.json();
            expect(body.message).toBe("Missing fields");
            expect(body.missing).toEqual(expect.arrayContaining(["country", "hhrole", "consortium", "organization"]));
        });

        test("rejects an invalid option code", async ({ request }) => {
            const response = await request.post("/calculaterisk", {
                headers: bearer(userToken),
                data: { ...payload, history: "no-such-code" },
            });
            expect(response.status()).toBe(422);
        });

        test("calculates a risk report without saving it", async ({ request }) => {
            const response = await request.post("/calculaterisk", { headers: bearer(userToken), data: payload });
            expect(response.status()).toBe(200);

            const body = await response.json();
            expect(body.report).toBeTruthy();
            expect(body.choices).toMatchObject({ name: payload.name, country: payload.country });
        });
    });

    test.describe("POST /reports", () => {
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.post("/reports", { data: payload });
            expect(response.status()).toBe(401);
        });

        test("rejects an unknown owner username", async ({ request }) => {
            const response = await request.post("/reports", {
                headers: bearer(userToken),
                data: { ...payload, ownerusername: "no-such-user" },
            });
            expect(response.status()).toBe(404);
        });

        test("saves a report", async ({ request }) => {
            const response = await request.post("/reports", { headers: bearer(userToken), data: payload });
            expect(response.status()).toBe(200);

            const body = await response.json();
            expect(body.reportDetails.id).toBeTruthy();
            expect(body.reportDetails.name).toBe(payload.name);
            reportId = body.reportDetails.id;
        });
    });

    test.describe("GET /reports", () => {
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get("/reports");
            expect(response.status()).toBe(401);
        });

        test("lists the saved report", async ({ request }) => {
            const response = await request.get("/reports", { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const reports = await response.json();
            const found = reports.find((r: { id: number }) => r.id === reportId);
            expect(found).toBeTruthy();
            expect(found.name).toBe(payload.name);
            expect(found.country.code).toBe(payload.country);
        });
    });

    test.describe("GET /reports/:id", () => {
        test("returns the report with its risks and choices", async ({ request }) => {
            const response = await request.get(`/reports/${reportId}`, { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const body = await response.json();
            expect(body.reportDetails.id).toBe(reportId);
            expect(body.report).toBeTruthy();
            expect(body.choices).toMatchObject({
                name: payload.name,
                country: payload.country,
                ownerusername: DEFAULT_USER.username,
            });
        });

        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.get("/reports/abc", { headers: bearer(userToken) });
            expect(response.status()).toBe(400);
        });

        test("returns 404 for an unknown id", async ({ request }) => {
            const response = await request.get("/reports/999999999", { headers: bearer(userToken) });
            expect(response.status()).toBe(404);
        });
    });

    test.describe("PATCH /reports/:id/status", () => {
        test("rejects a user who does not own the report", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(otherUserToken),
                data: { status: statusCodes[0] },
            });
            expect(response.status()).toBe(403);
        });

        test("returns 404 for an unknown report", async ({ request }) => {
            const response = await request.patch("/reports/999999999/status", {
                headers: bearer(userToken),
                data: { status: statusCodes[0] },
            });
            expect(response.status()).toBe(404);
        });

        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.patch("/reports/abc/status", {
                headers: bearer(userToken),
                data: { status: statusCodes[0] },
            });
            expect(response.status()).toBe(400);
        });

        test("returns 400 when the status field is missing", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(userToken),
                data: {},
            });
            expect(response.status()).toBe(400);
        });

        test("returns 422 for an invalid status code", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(userToken),
                data: { status: "no-such-status" },
            });
            expect(response.status()).toBe(422);
        });

        test("lets the owner set a status", async ({ request }) => {
            const status = statusCodes[statusCodes.length - 1];
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(userToken),
                data: { status },
            });
            expect(response.status()).toBe(200);

            const body = await response.json();
            expect(body.message).toContain(status);
            expect(body.details.report.name).toBe(payload.name);

            const fetched = await (await request.get(`/reports/${reportId}`, { headers: bearer(userToken) })).json();
            expect(fetched.choices.reportstatus).toBe(status);
        });

        test("lets an admin set a status on someone else's report", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(adminToken),
                data: { status: statusCodes[0] },
            });
            expect(response.status()).toBe(200);
        });
    });

    test.describe("PATCH /reports/:id", () => {
        test("rejects a user who does not own the report", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}`, {
                headers: bearer(otherUserToken),
                data: { ...payload, name: "Hijacked" },
            });
            expect(response.status()).toBe(403);
        });

        test("lets the owner update the report", async ({ request }) => {
            const newName = "Playwright test report (updated)";
            const response = await request.patch(`/reports/${reportId}`, {
                headers: bearer(userToken),
                data: { ...payload, name: newName },
            });
            expect(response.status()).toBe(200);

            const fetched = await (await request.get(`/reports/${reportId}`, { headers: bearer(userToken) })).json();
            expect(fetched.reportDetails.name).toBe(newName);
        });
    });

    test.describe("DELETE /reports/:id", () => {
        test("rejects a user who does not own the report", async ({ request }) => {
            const response = await request.delete(`/reports/${reportId}`, { headers: bearer(otherUserToken) });
            expect(response.status()).toBe(403);
        });

        test("returns 404 for an unknown report", async ({ request }) => {
            const response = await request.delete("/reports/999999999", { headers: bearer(userToken) });
            expect(response.status()).toBe(404);
        });

        test("lets the owner delete the report", async ({ request }) => {
            const response = await request.delete(`/reports/${reportId}`, { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const after = await request.get(`/reports/${reportId}`, { headers: bearer(userToken) });
            expect(after.status()).toBe(404);
            reportId = undefined; // already removed, skip cleanup
        });
    });
});
