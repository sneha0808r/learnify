const API_BASE = import.meta.env.VITE_API_BASE || "/api";

async function request(path, options = {}) {
  const { headers: customHeaders, ...restOptions } = options;

  const res = await fetch(`${API_BASE}${path}`, {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      ...(customHeaders || {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (err?.detail) {
        message = typeof err.detail === "string" ? err.detail : JSON.stringify(err.detail);
      }
    } catch {
      // keep default status error
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  healthCheck: () => request("/health"),
  listQuestions: () => request("/questions"),
  getQuestion: (id) => request(`/questions/${id}`),
  createQuestion: (payload) =>
    request("/questions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteQuestion: (id) =>
    request(`/questions/${id}`, {
      method: "DELETE",
    }),
  submitAttempt: (questionId, answers, userName = "Student") =>
    request(`/questions/${questionId}/submit`, {
      method: "POST",
      body: JSON.stringify({ user_name: userName, answers }),
    }),
  getAttempts: (questionId) => request(`/questions/${questionId}/attempts`),
};
