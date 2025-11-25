import { Router } from "express";
import * as planController from "./plans.controller.js";

export const plansRouter = Router();

plansRouter.post("/", planController.createPlan);
plansRouter.get("/", planController.listPlans);
