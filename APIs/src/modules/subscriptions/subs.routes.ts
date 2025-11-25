import { Router } from "express";
import * as subsController from "./subs.controller.js";

export const subsRouter = Router();

subsRouter.post("/intention", subsController.createSubscriptionIntention);
subsRouter.get("/me", subsController.getMySubscription);

subsRouter.post("/:id/suspend", subsController.suspend);
subsRouter.post("/:id/resume", subsController.resume);
subsRouter.post("/:id/cancel", subsController.cancel);
