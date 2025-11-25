import express from "express";
import cors from "cors";
import morgan from "morgan";

import { plansRouter } from "./modules/plans/plans.routes.js";
import { subsRouter } from "./modules/subscriptions/subs.routes.js";
import { webhooksRouter } from "./modules/webhooks/webhooks.routes.js";

import { geminiRouter } from "./gemini/gemini.routes.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/plans", plansRouter);
app.use("/api/subscriptions", subsRouter);
app.use("/api/webhooks", webhooksRouter);

app.use("/gemini", geminiRouter); // <-- NEW

const port = process.env.PORT || 5050;
app.listen(port, () => {
  console.log(`Gemini proxy running on http://localhost:${port}`);
});
