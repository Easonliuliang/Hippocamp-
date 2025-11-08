export const API = (path: string) =>
  `${import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"}${path}`

export async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(API(path), options)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}
