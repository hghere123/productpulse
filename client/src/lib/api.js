const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data;
}

export async function apiRequest(path, options = {}, token) {
  const headers = new Headers(options.headers ?? {});

  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  return parseResponse(response);
}

export function getImageUrl(path) {
  if (!path) {
    return `${API_URL}/uploads/placeholder-meal.svg`;
  }

  if (path.startsWith("http")) {
    return path;
  }

  return `${API_URL}${path}`;
}

export { API_URL };
