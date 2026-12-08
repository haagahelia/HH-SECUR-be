// Tests for the data the frontend uses to build the risk assessment form.
import { test, expect } from "@playwright/test";
import { bearer, loginDefaults } from "./helpers/auth";

// Form content and report status options.
test.describe("form content", () => {
    let userToken: string;

    // Log in once and reuse the user token.
    test.beforeAll(async ({ request }) => {
        ({ userToken } = await loginDefaults(request));
    });

    // GET /formcontent: the questions and their answer options.
    test.describe("GET /formcontent", () => {
        // Without an Authorization header the API must answer 401.
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get("/formcontent");
            expect(response.status()).toBe(401);
        });

        // Every choice question exists and has options with a code and Finnish and English texts.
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

        // The funding question also has its own three sub-questions with options.
        test("includes the funding sub-questions", async ({ request }) => {
            const form = await (await request.get("/formcontent", { headers: bearer(userToken) })).json();

            for (const subQuestion of ["exchange", "fundingsource", "fundinghistory"]) {
                expect(form.funding[subQuestion].options.length, subQuestion).toBeGreaterThan(0);
            }
        });
    });

    // GET /reportstatusoptions: the statuses a report can have.
    test.describe("GET /reportstatusoptions", () => {
        // Without an Authorization header the API must answer 401.
        test("rejects a request without a token", async ({ request }) => {
            const response = await request.get("/reportstatusoptions");
            expect(response.status()).toBe(401);
        });

        // At least one status is returned, each with a code and both translations.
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
