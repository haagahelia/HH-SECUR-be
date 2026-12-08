// Shared helper for the report tests.
import { APIRequestContext } from "@playwright/test";
import { bearer } from "./auth";

type Option = { code: string };

/**
 * Builds a valid report payload from live data, so the tests do not depend on exact seed codes:
 * the first option of every form field, the first country and the first organization.
 */
export async function buildReportPayload(
    request: APIRequestContext,
    token: string,
    overrides: Record<string, unknown> = {},
) {
    const headers = bearer(token);

    const form = await (await request.get("/formcontent", { headers })).json();
    const countries = (await (await request.get("/countries", { headers })).json()).countries;
    const organizations = (await (await request.get("/organizations", { headers })).json()).organizations;

    const first = (options: Option[]) => options[0].code;

    const funding = first(form.funding.options);
    const payload: Record<string, unknown> = {
        name: "Playwright test report",
        country: countries[0].code,
        organization: [organizations[0].id],
        organizationtype: first(form.organizationtype.options),
        hhrole: first(form.hhrole.options),
        collaborationtype: [first(form.collaborationtype.options)],
        history: first(form.history.options),
        contract: first(form.contract.options),
        funding,
        liability: first(form.liability.options),
        personalinformation: first(form.personalinformation.options),
        dualuse: first(form.dualuse.options),
        ethics: first(form.ethics.options),
        duration: first(form.duration.options),
        consortium: first(form.consortium.options),
        additionalinformation: "Created by the Playwright API tests",
    };

    // The first funding option means "external funding", which needs the three sub-choices.
    if (funding === "option1") {
        payload.exchange = first(form.funding.exchange.options);
        payload.fundinghistory = first(form.funding.fundinghistory.options);
        payload.fundingsource = first(form.funding.fundingsource.options);
    }

    return { ...payload, ...overrides };
}
