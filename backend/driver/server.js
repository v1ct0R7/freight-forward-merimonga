import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "../database/db.js";
import "../database/models/index.js";
import driverRouter from "./routes/driverRoute.js";

// the server cannot work without this value (see .env.example)
if (!process.env.DRIVER_JWT_SECRET) {
  console.log("Missing values in .env: DRIVER_JWT_SECRET");
  process.exit(1);
}

const app = express();
const port = process.env.DRIVER_PORT || process.env.PORT || 4002;
connectDB();

app.use(express.json());
const allowedOrigins = [process.env.DRIVER_URL, "http://localhost:7777"].filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
}));

app.use("/api/driver", driverRouter);

app.get("/", (req, res) => {
  res.send("API working");
});

app.listen(port, () => {
  console.log("Driver server started on port", port);
});
