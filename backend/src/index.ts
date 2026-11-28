import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "./lib/config.js";
import { errorHandler } from "./lib/http.js";
import { authRouter } from "./routes/auth.js";
import { meRouter } from "./routes/me.js";
import { communityRouter } from "./routes/community.js";
import { marketRouter } from "./routes/market.js";
import { growthRouter } from "./routes/growth.js";
import { billingRouter } from "./routes/billing.js";

const app = express();
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "200kb" }));

app.get("/health", (_req, res) => res.json({ ok: true, service: "sakhi-api" }));

// Order matters: public routes (auth, plans, webhooks, communities) before auth-guarded routers.
app.use("/auth", authRouter);
app.use(billingRouter);
app.use(meRouter);
app.use(communityRouter);
app.use(marketRouter);
app.use(growthRouter);

app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.use(errorHandler);

if (process.env.VERCEL !== "1") {
  app.listen(config.port, () => {
    console.log(`Sakhi API listening on http://localhost:${config.port}`);
  });
}

export default app;
