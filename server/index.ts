import app from "./app.js";

const PORT = Number(process.env.PORT || 3001);

console.log(`[api] listening http://localhost:${PORT}`);

export default {
  port: PORT,
  fetch: app.fetch,
};
