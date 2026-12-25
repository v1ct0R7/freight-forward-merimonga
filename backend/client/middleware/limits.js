import { rateLimit } from "express-rate-limit";

const limit = (options) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ code: "too_many_attempts" }),
    ...options,
  });

// only wrong passwords count, so a normal login never gets blocked
export const loginLimit = limit({ limit: 10, skipSuccessfulRequests: true });
export const registerLimit = limit({ limit: 20 });
export const resetLimit = limit({ limit: 5 });
