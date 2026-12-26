import request from "./api";

const AUTH_URL = "/api/v1/auth";

export async function register(data) {
  const response = await request(`${AUTH_URL}/register`, {
    method: "POST",
    body: JSON.stringify(data),
  });

  return response.json();
}

export async function login(data) {
  const response = await request(`${AUTH_URL}/login`, {
    method: "POST",
    body: JSON.stringify(data),
  });

  return response.json();
}

export async function me(token) {
  const response = await request(`${AUTH_URL}/me`, {
    method: "GET",
    token,
  });

  return response.json();
}