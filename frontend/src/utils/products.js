const BASE_URL = "http://localhost:3000/api";

export const fetchProducts = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.category && filters.category !== "All")
    params.append("category", filters.category);
  if (filters.species && filters.species !== "All")
    params.append("species", filters.species);
  if (filters.minPrice) params.append("minPrice", filters.minPrice);
  if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
  if (filters.onSale)   params.append("onSale", "true");
  if (filters.search)   params.append("search", filters.search);
  if (filters.sortBy)   params.append("sortBy", filters.sortBy);
  if (filters.owner) params.append("owner", filters.owner);
  
  const res = await fetch(`${BASE_URL}/products?${params.toString()}`);
  const data = await res.json();
  return data.data;
};

export const fetchProductById = async (id) => {
  const res = await fetch(`${BASE_URL}/products/${id}`);
  const data = await res.json();
  return data.data;
};