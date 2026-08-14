import rateLimit from "express-rate-limit";

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many login attempts. Try again later."
});

export default loginLimit;