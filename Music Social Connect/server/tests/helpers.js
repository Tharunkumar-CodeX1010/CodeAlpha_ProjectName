import "dotenv/config";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app.js";

export async function startServer() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);

  const server = app.listen(0, () => {});

  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  return {
    base,
    uri,
    close: async () => {
      server.close();
      await mongoose.disconnect();
      await mongod.stop();
    },
  };
}

export function jsonFetch(url, { method = "GET", token, body, headers = {} } = {}) {
  const h = { ...headers };
  if (body) h["Content-Type"] = "application/json";
  if (token) h.Authorization = `Bearer ${token}`;
  return fetch(url, {
    method,
    headers: h,
    body: body ? JSON.stringify(body) : undefined,
  });
}

export const register = (base, data) =>
  jsonFetch(base + "/api/auth/register", { method: "POST", body: data });

export const login = (base, email, password) =>
  jsonFetch(base + "/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
