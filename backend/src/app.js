import express from "express";
import cors from "cors";

import healthRoute from "./routes/health.route.js";
import authRoute from "./routes/auth.route.js";
import tenantRoute from "./routes/tenant.route.js";
import userRoute from "./routes/user.route.js";
import projectRoute from "./routes/project.route.js";
import taskRoute from "./routes/task.route.js";
import auditRoutes from "./routes/audit.route.js";
import dashboardRoutes from "./routes/dashboard.route.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

/* ================= CORS ================= */
app.use(
  cors({
    origin: ["http://localhost:3000"],
    credentials: true
  })
);

app.use(express.json());

/* ================= ROUTES ================= */
app.use("/api/health", healthRoute);
app.use("/api/auth", authRoute);
app.use("/api/tenants", tenantRoute);

/* DOMAIN ROUTES */
app.use("/api", userRoute);
app.use("/api", projectRoute);
app.use("/api", taskRoute); // ✅ THIS ENABLES /api/projects/:id/tasks
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/audit", auditRoutes);

/* ERROR HANDLER */
app.use(errorHandler);

export default app;