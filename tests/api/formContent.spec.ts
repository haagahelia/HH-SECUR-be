import { test, expect } from "@playwright/test";
import { bearer, loginDefaults } from "./helpers/auth";

test.describe("form content", () => {
    let userToken: string;

    test.beforeAll(async ({ request }) => {
        ({ userToken } = await loginDefaults(request));
    });

    test.describe("GET /formcontent", () => {
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get("/formcontent");
            expect(response.status()).toBe(401);
        });

        test("returns every question with translated options", async ({ request }) => {
            const response = await request.get("/formcontent", { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const form = await response.json();
            const choiceQuestions = [
                "hhrole",
                "consortium",
                "history",
                "organizationtype",
                "contract",
                "collaborationtype",
                "funding",
                "liability",
                "personalinformation",
                "dualuse",
                "ethics",
                "duration",
            ];

            for (const question of choiceQuestions) {
                expect(form, `question ${question}`).toHaveProperty(question);
                const { options } = form[question];
                expect(options.length, `options of ${question}`).toBeGreaterThan(0);
                expect(options[0]).toEqual({
                    code: expect.any(String),
                    fi: expect.any(String),
                    en: expect.any(String),
                });
            }

            expect(form.name.type).toBe("TextField");
            expect(form.additionalinformation.type).toBe("TextField");
        });

        test("includes the funding sub-questions", async ({ request }) => {
            const form = await (await request.get("/formcontent", { headers: bearer(userToken) })).json();

            for (const subQuestion of ["exchange", "fundingsource", "fundinghistory"]) {
                expect(form.funding[subQuestion].options.length, subQuestion).toBeGreaterThan(0);
            }
        });
    });

    test.describe("GET /reportstatusoptions", () => {
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get("/reportstatusoptions");
            expect(response.status()).toBe(401);
        });

        test("returns the available report statuses", async ({ request }) => {
            const response = await request.get("/reportstatusoptions", { headers: bearer(userToken) });
            expect(response.status()).toBe(200);

            const { statuses } = await response.json();
            expect(statuses.length).toBeGreaterThan(0);
            expect(statuses[0]).toEqual(
                expect.objectContaining({ code: expect.any(String), fi: expect.any(String), en: expect.any(String) }),
            );
        });
    });
});
