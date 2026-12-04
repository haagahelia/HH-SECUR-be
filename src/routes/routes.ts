import { Express } from "express";
import { createUserRoutes } from "./userRoutes.js";
import { createTestRoutes } from "./testRoutes.js";
import { createProjectRoutes } from "./projectRoutes.js";
import { createOrganizationRoutes } from "./organizationRoutes.js";
import { createCountryRoutes } from "./countryRoutes.js";
import { createFormContentRoutes } from "./formContentRoutes.js";

// Endpoints offered by the system, define routes related to a specific resource first and then add them here
export const createRoutes = (app: Express) => {
    createUserRoutes(app);
    createTestRoutes(app);
    createProjectRoutes(app);
    createOrganizationRoutes(app);
    createCountryRoutes(app);
    createFormContentRoutes(app);
};