import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "../database/db.js";
import "../database/models/index.js";
import adminRouter from "./routes/adminRoute.js";
import companyRouter from "./routes/companyRoute.js";
import driverRouter from "./routes/driverRoute.js";
import workerRouter from "./routes/workerRoute.js";
import customerRouter from "./routes/customerRoute.js";
import orderRouter from "./routes/orderRoute.js";
import containerRouter from "./routes/containerRoute.js";

// the server cannot work without these values (see .env.example)
const required = ["JWT_SECRET", "WORKER_JWT_SECRET", "ADMIN_EMAIL", "ADMIN_PASSWORD"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.log("Missing values in .env:", missing.join(", "));
  process.exit(1);
}

const app = express();
const port = process.env.ADMIN_PORT || process.env.PORT || 4000;
connectDB();

app.use(express.json());
const allowedOrigins = [process.env.ADMIN_URL, "http://localhost:5001"].filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
}));

app.use("/api/admin", adminRouter);
app.use("/api/company", companyRouter);
app.use("/api/driver", driverRouter);
app.use("/api/worker", workerRouter);
app.use("/api/customer", customerRouter);
app.use("/api/order", orderRouter);
app.use("/api/container", containerRouter);

app.get("/", (req, res) => {
  res.send("API working");
});

// Vercel calls the app itself, everywhere else it listens on a port
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log("Admin server started on port", port);
  });
}

export default app;
