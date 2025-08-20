import axios from "axios";

// CRA uses REACT_APP_* envs
const baseURL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080";
const apiUrl = `${baseURL}/api/products`;

/**
 * Fetch a Spring Data Page<Product>
 * @param {{ q?: string, page?: number, size?: number, sort?: string }} opts
 * @returns {Promise<{content: any[], number: number, size: number, totalPages: number, totalElements: number, last: boolean}>}
 */
export async function fetchProductsPaged({ q, page = 0, size = 20, sort = "id,desc" } = {}) {
  const params = { page, size, sort };
  if (q && q.trim()) params.q = q.trim();
  const { data } = await axios.get(apiUrl, { params });
  return data;
}