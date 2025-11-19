// src/pages/home.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import HomePage from "./HomePage";
import ProductListItem from "../components/products/ProductListItem";
import { getProductsApi } from "../util/productApi";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef();

  const category = "Electronics";

  const fetchProducts = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await getProductsApi(category, page, 10);
      console.log(res.data); // kiểm tra dữ liệu từ API
      setProducts(prev => [...prev, ...res.data.data]);
      setHasMore(page < res.data.totalPages);
      setPage(prev => prev + 1);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [loading, hasMore, page, category]);

  useEffect(() => {
    const loadProducts = async () => {
      await fetchProducts();
    };
    loadProducts();
  }, [fetchProducts]);

  const lastProductRef = useCallback(
    node => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasMore) {
          fetchProducts();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore, fetchProducts]
  );

  return (
    <div style={{ padding: 20 }}>
      <HomePage /> {/* Thông báo */}
      <h1>{category}</h1>
      <div>
        {products.map((product, index) => {
          if (products.length === index + 1) {
            return (
              <div key={product._id} ref={lastProductRef}>
                <ProductListItem product={product} />
              </div>
            );
          } else {
            return <ProductListItem key={product._id} product={product} />;
          }
        })}
      </div>
      {loading && <p>Đang tải...</p>}
      {!hasMore && <p>Đã tải hết sản phẩm</p>}
    </div>
  );
};

export default Home;
