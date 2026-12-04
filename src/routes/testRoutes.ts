/*
Routes related to various development phase functionalities.
Consider retiring once they become deprecated.
*/

import { Express} from "express";
import { addDefaultAdmin, addDefaultUser, testFindCountryByCode, tokenStatus, tokenStatusAdmin } from "../controllers/testController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { requireAdmin } from "../utils/jwt.js";
import { populateDatabase } from "../controllers/populateDatabaseController.js";

export const createTestRoutes = (app: Express) => {
    app.get("/tokenstatus", authenticate, tokenStatus);

    app.get("/tokenstatusadmin", authenticate, requireAdmin, tokenStatusAdmin);

    app.get("/defaultuser", addDefaultUser);

    app.get("/defaultadmin", addDefaultAdmin);

    app.get("/populatedatabase", authenticate, requireAdmin, populateDatabase);

    app.post("/testcode", testFindCountryByCode)
}
