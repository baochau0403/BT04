import axios from './axios.customize';

const createUserApi = (name, email, password) => {
    const URL_API = "/v1/api/register";
    const data = { name, email, password };
    return axios.post(URL_API, data);
}

const loginApi = (email, password) => {
    const URL_API = "/v1/api/login";
    const data = { email, password };
    return axios.post(URL_API, data);
}

const getUsersApi = () => {
    const URL_API = "/v1/api/user";
    return axios.get(URL_API);
}

const getProductsApi = (
  page = 1,
  limit = 12,
  category = "",
  search = "",
  minPrice = null,
  maxPrice = null,
  inStock = false,
  sort = "newest"
) => {
  const params = new URLSearchParams();
  params.append("page", page);
  params.append("limit", limit);
  if (category) params.append("category", category);
  if (search) params.append("search", search);
  if (minPrice !== null) params.append("minPrice", minPrice);
  if (maxPrice !== null) params.append("maxPrice", maxPrice);
  if (inStock) params.append("inStock", "true");
  if (sort) params.append("sort", sort);

  const URL_API = `/v1/api/products?${params.toString()}`;
  return axios.get(URL_API);
};

const getProductsByCategoryApi = (category, page = 1, limit = 10) => {
    const URL_API = `/v1/api/products/category/${category}?page=${page}&limit=${limit}`;
    return axios.get(URL_API);
}

const getProductByIdApi = (id) => {
    const URL_API = `/v1/api/products/${id}`;
    return axios.get(URL_API);
}

const getCategoriesApi = () => {
    const URL_API = "/v1/api/categories";
    return axios.get(URL_API);
}

const createProductApi = (formData) => {
    const URL_API = "/v1/api/products";
    return axios.post(URL_API, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
}

const updateProductApi = (id, formData) => {
    const URL_API = `/v1/api/products/${id}`;
    return axios.put(URL_API, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
}

const deleteProductApi = (id) => {
    const URL_API = `/v1/api/products/${id}`;
    return axios.delete(URL_API);
}

const createCategoryApi = (categoryData) => {
    const URL_API = "/v1/api/categories";
    return axios.post(URL_API, categoryData);
}

const uploadImageApi = (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const URL_API = "/v1/api/upload";
    return axios.post(URL_API, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
}

export {
    createUserApi,
    loginApi,
    getUsersApi,
    getProductsApi,
    getProductsByCategoryApi,
    getProductByIdApi,
    getCategoriesApi,
    createProductApi,
    updateProductApi,
    deleteProductApi,
    createCategoryApi,
    uploadImageApi
}