import axios from './axios.customize';

const BASE_URL = "/v1/api/products";

/**
 * Lấy sản phẩm theo danh mục, phân trang
 * @param {string} category - Danh mục sản phẩm
 * @param {number} page - Trang hiện tại
 * @param {number} limit - Số sản phẩm/trang
 * @returns Promise axios
 */
export const getProductsApi = (category, page = 1, limit = 10) => {
  return axios.get(BASE_URL, {
    params: { category, page, limit }
  });
};

/**
 * Lấy chi tiết sản phẩm theo id
 * @param {string} id
 */
export const getProductDetailApi = (id) => {
  return axios.get(`${BASE_URL}/${id}`);
};
