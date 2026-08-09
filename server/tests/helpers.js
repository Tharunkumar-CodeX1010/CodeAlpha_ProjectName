import "dotenv/config";
import app from "../app.js";

export async function startServer({ connectDb = false } = {}) {
  if (connectDb) {
    const { default: connectDB } = await import("../config/db.js");
    await connectDB();
  }

  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({
        base: `http://127.0.0.1:${port}`,
        close: () =>
          new Promise((resolveClose) => server.close(resolveClose)),
      });
    });
  });
}

export function jsonFetch(url, { method = "GET", token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}
