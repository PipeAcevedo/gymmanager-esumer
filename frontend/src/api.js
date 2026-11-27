const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');

export async function apiRequest(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(`No se pudo conectar con la API (${API_URL}). Comprueba que el backend esté iniciado.`);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof data === 'object' && data !== null ? data.error : '';
    throw new Error(message || `La solicitud falló con el código HTTP ${response.status}.`);
  }

  return data;
}

export function sendJson(path, method, body) {
  return apiRequest(path, { method, body: JSON.stringify(body) });
}

export { API_URL };
