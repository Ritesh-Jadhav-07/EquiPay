
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

const app = express();

// 1. CORS configuration (MUST come before routes)
const allowedOrigins = [
  "http://localhost:5173",
  "https://equipay-sigma.vercel.app",
  process.env.CORS_ORIGIN
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));

// 2. Body parsers
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// 3. Static files and cookies
app.use(express.static("public"));
app.use(cookieParser());

// 4. Import routes
import healthCheckRouter from "./src/routes/healthcheck.route.js";
import userRouter from "./src/routes/user.routes.js";
import friendRouter from "./src/routes/friends.routes.js";
import expenseRouter from "./src/routes/expense.routes.js";
import settlementRouter from "./src/routes/settlement.routes.js";
import dashboardRouter from "./src/routes/dashboard.routes.js";
import groupRouter from "./src/routes/group.routes.js";

// 5. API routes
app.use("/api/v1/users", userRouter);
app.use("/api/v1/friends", friendRouter);
app.use("/api/v1/groups", groupRouter);
app.use("/api/v1/expenses", expenseRouter);
app.use("/api/v1/settlements", settlementRouter);
app.use("/api/v1/dashboard", dashboardRouter);

export { app };
