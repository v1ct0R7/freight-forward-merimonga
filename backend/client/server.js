import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import "dotenv/config";
import connectDB from "../database/db.js";
import "../database/models/index.js";
import authRouter from "./routes/authRoute.js";
import shipmentRouter from "./routes/shipmentRoute.js";
import addressRouter from "./routes/addressRoute.js";
import documentRouter from "./routes/documentRoute.js";
import publicRouter from "./routes/publicRoute.js";

// the server cannot work without this value (see .env.example)
if (!process.env.CLIENT_JWT_SECRET) {
  console.log("Missing values in .env: CLIENT_JWT_SECRET");
  process.exit(1);
}

const app = express();
const port = process.env.CLIENT_PORT || process.env.PORT || 4001;
connectDB();

// a published server sits behind a proxy, this gives the real address of the visitor to the login limit
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

const allowedOrigins = [process.env.CLIENT_URL, "http://localhost:5000"].filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true, // the login is kept in a cookie
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/shipments", shipmentRouter);
app.use("/api/addresses", addressRouter);
app.use("/api/documents", documentRouter);
app.use("/api", publicRouter);

app.get("/", (req, res) => {
  res.send("API working");
});

app.use((req, res) => {
  res.status(404).json({ code: "not_found" });
});

// The main page expects a real HTTP status and { code }. Express 5 sends every error
// thrown in a controller here, so the controllers do not need try / catch.
app.use((error, req, res, next) => {
  const status = error.status || (error.name === "MulterError" ? 422 : 500);
  if (status >= 500) console.log(error);
  res.status(status).json({
    code: error.code && status < 500 ? error.code : status < 500 ? "request" : "server",
    ...(error.fieldErrors && { fieldErrors: error.fieldErrors }),
  });
});

// Vercel calls the app itself, everywhere else it listens on a port
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log("Client server started on port", port);
  });
}

export default app;
