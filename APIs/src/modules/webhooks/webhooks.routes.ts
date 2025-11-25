import { Router } from "express";
import * as webhooksController from "./webhooks.controller.js";

export const webhooksRouter = Router();

webhooksRouter.post(
  "/paymob/subscriptions",
  webhooksController.paymobSubscriptionWebhook
);
