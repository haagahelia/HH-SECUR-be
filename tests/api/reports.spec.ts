// Tests for calculating, saving, reading, updating and deleting risk reports.
import { test, expect } from "@playwright/test";
import { bearer, createTempUser, DEFAULT_USER, loginDefaults, login } from "./helpers/auth";
import { buildReportPayload } from "./helpers/reports";

// Run the tests in order: later tests use the data created by earlier ones.
test.describe.configure({ mode: "serial" });

// The whole life cycle of one report, owned by the default user.
test.describe("reports", () => {
    let userToken: string;
    let adminToken: string;
    let otherUserToken: string;
    let otherUserId: number | undefined;
    let reportId: number | undefined;
    let payload: Record<string, unknown>;
    let statusCodes: string[];

    // Prepare the tokens, a second user, a valid report payload and the status codes.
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

    // Clean up: delete the report (if still there) and the second user.
    test.afterAll(async ({ request }) => {
        if (reportId) {
            await request.delete(`/reports/${reportId}`, { headers: bearer(adminToken) });
        }
        if (otherUserId) {
            await request.delete(`/users/${otherUserId}`, { headers: bearer(adminToken) });
        }
    });

    // POST /calculaterisk: calculate the risks without saving anything.
    test.describe("POST /calculaterisk", () => {
        // Without an Authorization header the API must answer 401.
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.post("/calculaterisk", { data: payload });
            expect(response.status()).toBe(401);
        });

        // An empty request returns 422 and names the missing fields.
        test("lists the missing fields", async ({ request }) => {
            const response = await request.post("/calculaterisk", { headers: bearer(userToken), data: {} });
            expect(response.status()).toBe(422);

            const body = await response.json();
            expect(body.message).toBe("Missing fields");
            expect(body.missing).toEqual(expect.arrayContaining(["country", "hhrole", "consortium", "organization"]));
        });

        // An answer code that does not exist is rejected (422).
        test("rejects an invalid option code", async ({ request }) => {
            const response = await request.post("/calculaterisk", {
                headers: bearer(userToken),
                data: { ...payload, history: "no-such-code" },
            });
            expect(response.status()).toBe(422);
        });

        // A valid payload returns the calculated report and echoes the choices.
        test("calculates a risk report without saving it", async ({ request }) => {
            const response = await request.post("/calculaterisk", { headers: bearer(userToken), data: payload });
            expect(response.status()).toBe(200);

            const body = await response.json();
            expect(body.report).toBeTruthy();
            expect(body.choices).toMatchObject({ name: payload.name, country: payload.country });
        });
    });

    // POST /reports: save a report.
    test.describe("POST /reports", () => {
        // Without an Authorization header the API must answer 401.
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.post("/reports", { data: payload });
            expect(response.status()).toBe(401);
        });

        // The report owner must be an existing user (404).
        test("rejects an unknown owner username", async ({ request }) => {
            const response = await request.post("/reports", {
                headers: bearer(userToken),
                data: { ...payload, ownerusername: "no-such-user" },
            });
            expect(response.status()).toBe(404);
        });

        // Save the report and remember its id for the tests below.
        test("saves a report", async ({ request }) => {
            const response = await request.post("/reports", { headers: bearer(userToken), data: payload });
            expect(response.status()).toBe(200);

            const body = await response.json();
            expect(body.reportDetails.id).toBeTruthy();
            expect(body.reportDetails.name).toBe(payload.name);
            reportId = body.reportDetails.id;
        });
    });

    // GET /reports: list all reports.
    test.describe("GET /reports", () => {
        // Without an Authorization header the API must answer 401.
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get("/reports");
            expect(response.status()).toBe(401);
        });

        // The saved report is in the list with the right name and country.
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

    // GET /reports/:id: fetch one report.
    test.describe("GET /reports/:id", () => {
        // The response has the report details, the risk results and the chosen answers.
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

        // An id that is not a number is a bad request (400).
        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.get("/reports/abc", { headers: bearer(userToken) });
            expect(response.status()).toBe(400);
        });

        // An id that does not exist gives 404.
        test("returns 404 for an unknown id", async ({ request }) => {
            const response = await request.get("/reports/999999999", { headers: bearer(userToken) });
            expect(response.status()).toBe(404);
        });
    });

    // PATCH /reports/:id/status: only the owner or an admin may change the status.
    test.describe("PATCH /reports/:id/status", () => {
        // Another normal user is not allowed (403).
        test("rejects a user who does not own the report", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(otherUserToken),
                data: { status: statusCodes[0] },
            });
            expect(response.status()).toBe(403);
        });

        // An id that does not exist gives 404.
        test("returns 404 for an unknown report", async ({ request }) => {
            const response = await request.patch("/reports/999999999/status", {
                headers: bearer(userToken),
                data: { status: statusCodes[0] },
            });
            expect(response.status()).toBe(404);
        });

        // An id that is not a number is a bad request (400).
        test("returns 400 for a non-numeric id", async ({ request }) => {
            const response = await request.patch("/reports/abc/status", {
                headers: bearer(userToken),
                data: { status: statusCodes[0] },
            });
            expect(response.status()).toBe(400);
        });

        // The status field is required (400).
        test("returns 400 when the status field is missing", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(userToken),
                data: {},
            });
            expect(response.status()).toBe(400);
        });

        // The status code must be one of the known statuses (422).
        test("returns 422 for an invalid status code", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(userToken),
                data: { status: "no-such-status" },
            });
            expect(response.status()).toBe(422);
        });

        // The owner changes the status and the change is saved.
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

        // An admin may change the status of any report.
        test("lets an admin set a status on someone else's report", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}/status`, {
                headers: bearer(adminToken),
                data: { status: statusCodes[0] },
            });
            expect(response.status()).toBe(200);
        });
    });

    // PATCH /reports/:id: update the report contents.
    test.describe("PATCH /reports/:id", () => {
        // Another normal user is not allowed (403).
        test("rejects a user who does not own the report", async ({ request }) => {
            const response = await request.patch(`/reports/${reportId}`, {
                headers: bearer(otherUserToken),
                data: { ...payload, name: "Hijacked" },
            });
            expect(response.status()).toBe(403);
        });

        // The owner renames the report and the new name is saved.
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

    // DELETE /reports/:id: remove a report.
    test.describe("DELETE /reports/:id", () => {
        // Another normal user is not allowed (403).
        test("rejects a user who does not own the report", async ({ request }) => {
            const response = await request.delete(`/reports/${reportId}`, { headers: bearer(otherUserToken) });
            expect(response.status()).toBe(403);
        });

        // An id that does not exist gives 404.
        test("returns 404 for an unknown report", async ({ request }) => {
            const response = await request.delete("/reports/999999999", { headers: bearer(userToken) });
            expect(response.status()).toBe(404);
        });

        // The owner deletes the report, after which it is no longer found.
        test("lets the owner delete the report", async ({ request }) => {
            const response = await request.delete(`/reports/${reportId}`, { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const after = await request.get(`/reports/${reportId}`, { headers: bearer(userToken) });
            expect(after.status()).toBe(404);
            reportId = undefined; // already removed, skip cleanup
        });
    });
});
