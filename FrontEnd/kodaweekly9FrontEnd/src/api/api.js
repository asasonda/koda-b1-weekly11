const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not configured");
}

async function request(path, options = {}) {
  const {
    token = sessionStorage.getItem("accessToken"),
    headers,
    ...restOptions
  } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "omit",
    ...restOptions,
    headers: {
      Accept: "application/json",
      ...(restOptions.body &&
        !(restOptions.body instanceof FormData) && {
          "Content-Type": "application/json",
        }),
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
      ...headers,
    },
  });

  if (!response.ok) {
    const problem = await response.json().catch(() => null);

    const correlationId =
      response.headers.get("X-Correlation-ID") || problem?.correlationId;

    const message =
      problem?.detail || problem?.title || `HTTP Error ${response.status}`;

    const reference = correlationId ? ` | Reference: ${correlationId}` : "";

    throw new Error(`${message} ${reference}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response;
}

export default request;
