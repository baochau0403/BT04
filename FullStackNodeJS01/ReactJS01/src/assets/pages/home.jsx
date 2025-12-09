
import { useEffect, useState, useContext } from "react";
import {
  Card,
  Col,
  Row,
  Pagination,
  Empty,
  Tag,
  Input,
  Select,
  Button,
  Typography,
  Space,
  Skeleton,
} from "antd";
import { SearchOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { getProductsApi, getCategoriesApi } from "../util/api";
import { CartContext } from "../context/cart.context.jsx";
const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize] = useState(6);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const { addToCart } = useContext(CartContext);

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { fetchProducts(); }, [currentPage, selectedCategory, searchTerm]);

  const fetchCategories = async () => {
    try {
      const res = await getCategoriesApi();
      if (res && res.EC === 0) setCategories(res.categories || []);
    } catch (err) { console.error(err); }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProductsApi(currentPage, pageSize, selectedCategory, searchTerm);
      if (res && res.EC === 0) {
        setProducts(res.products);
        setTotal(res.pagination.totalProducts);
      }
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/300x300.png?text=No+Image";

    // Nếu đã là URL đầy đủ
    if (imagePath.startsWith("http")) return imagePath;

    // Lấy tên file từ mọi dạng đường dẫn
    const filename = imagePath.split('/').pop().split('\\').pop();

    // Trả về URL đúng với cấu hình Express static public
    return `http://localhost:8080/images/products/${filename}`;
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8f9fa", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Title level={1} style={{ margin: 0 }}>Cửa hàng trực tuyến</Title>
          <Text type="secondary" style={{ fontSize: 18, display: "block", marginTop: 8 }}>
            Khám phá hàng ngàn sản phẩm chất lượng với giá tốt nhất
          </Text>
        </div>

        <Card style={{ marginBottom: 32, borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} md={12} lg={10}>
              <Search
                placeholder="Tìm kiếm tên sản phẩm..."
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
                onSearch={(v) => { setSearchTerm(v); setCurrentPage(1); }}
                style={{ width: "100%" }}
              />
            </Col>
            <Col xs={24} md={8} lg={6}>
              <Select
                placeholder="Tất cả danh mục"
                size="large"
                allowClear
                style={{ width: "100%" }}
                value={selectedCategory || undefined}
                onChange={(v) => { setSelectedCategory(v || ""); setCurrentPage(1); }}
              >
                <Option value="">Tất cả danh mục</Option>
                {categories.map(c => (
                  <Option key={c._id} value={c.name}>
                    {c.name} ({c.productCount})
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} md={4} lg={8} style={{ textAlign: "right" }}>
              <Text strong style={{ fontSize: 16, color: "#595959" }}>
                Tổng: <Text strong style={{ color: "#1890ff" }}>{total}</Text> sản phẩm
              </Text>
            </Col>
          </Row>
        </Card>

        <Row gutter={[24, 32]}>
          {loading ? (
            [...Array(6)].map((_, i) => (
              <Col xs={24} sm={12} md={8} lg={8} key={i}>
                <Card hoverable style={{ borderRadius: 16, overflow: "hidden" }}>
                  <Skeleton active avatar={{ size: 200, shape: "square" }} paragraph={{ rows: 4 }} />
                </Card>
              </Col>
            ))
          ) : products.length === 0 ? (
            <Col span={24}>
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <Text strong style={{ fontSize: 18 }}>
                    {searchTerm || selectedCategory ? "Không tìm thấy sản phẩm phù hợp" : "Chưa có sản phẩm"}
                  </Text>
                }
                style={{ margin: "80px 0" }}
              />
            </Col>
          ) : (
            products.map(product => (
              <Col xs={24} sm={12} md={8} lg={8} key={product._id}>
                <Card
                  hoverable
                  style={{
                    borderRadius: 16,
                    overflow: "hidden",
                    boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                    transition: "all 0.3s",
                    height: "100%",
                  }}
                  bodyStyle={{ padding: "20px", display: "flex", flexDirection: "column", height: "100%" }}
                >
                  <div
                    style={{
                      height: 220,
                      backgroundColor: "#fafafa",
                      borderRadius: 12,
                      overflow: "hidden",
                      margin: "-20px -20px 20px -20px",
                      position: "relative",
                    }}
                  >
                    <img
                      src={getImageUrl(product.image)}
                      alt={product.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s" }}
                      onMouseEnter={e => e.currentTarget.style.transform = "scale(1.08)"}
                      onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
                    />
                    {product.stock <= 5 && (
                      <Tag color="red" style={{ position: "absolute", top: 12, right: 12, fontWeight: "bold" }}>
                        Chỉ còn {product.stock} sp
                      </Tag>
                    )}
                  </div>

                  <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                    <Title level={4} style={{ margin: "0 0 8px 0", fontSize: 17, fontWeight: 600 }}>
                      {product.name}
                    </Title>

                    <Space direction="vertical" size={6} style={{ marginBottom: 12 }}>
                      <Text strong type="danger" style={{ fontSize: 20 }}>
                        {product.price.toLocaleString("vi-VN")} ₫
                      </Text>
                      <Tag color="blue" style={{ borderRadius: 6 }}>
                        {product.category}
                      </Tag>
                    </Space>

                    <Text
                      type="secondary"
                      style={{
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        fontSize: 13.8,
                        lineHeight: 1.5,
                        marginBottom: 16,
                      }}
                    >
                      {product.description || "Sản phẩm chất lượng cao, giao hàng nhanh chóng"}
                    </Text>

                    <Text
                      style={{
                        display: "block",
                        marginTop: 6,
                        color: product.stock <= 5 ? "#f5222d" : "#52c41a",
                        fontWeight: 500,
                        fontSize: 13.5,
                      }}
                    >
                      Còn lại: {product.stock} sản phẩm
                    </Text>

                    <Button
                      type="primary"
                      size="large"
                      icon={<ShoppingCartOutlined />}
                      block
                      style={{ borderRadius: 10, height: 48, fontSize: 16, fontWeight: 600, marginTop: 12 }}
                      onClick={() => addToCart(product)}
                    >
                      Thêm vào giỏ hàng
                    </Button>
                  </div>
                </Card>
              </Col>
            ))
          )}
        </Row>

        {products.length > 0 && (
          <div style={{ textAlign: "center", marginTop: 60, padding: "40px 0" }}>
            <Pagination
              current={currentPage}
              total={total}
              pageSize={pageSize}
              onChange={handlePageChange}
              showSizeChanger={false}
              showQuickJumper
              showTotal={(total, range) => (
                <span style={{ fontSize: 15, color: "#595959" }}>
                  Hiển thị <strong>{range[0]}-{range[1]}</strong> trong <strong>{total}</strong> sản phẩm
                </span>
              )}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;