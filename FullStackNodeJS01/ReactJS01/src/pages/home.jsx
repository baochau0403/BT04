import { useEffect, useState, useContext } from "react";
import { Card, Col, Row, Pagination, Empty, Tag, Input, Select, Button, Typography, Skeleton } from "antd";
import { SearchOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { getProductsApi, getCategoriesApi } from "../util/api";
import { CartContext } from "../components/context/CartContext";
import { getImageUrl } from "../util/image";

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize] = useState(12);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [sort, setSort] = useState("newest");
  const [inStock, setInStock] = useState(false);
  const { addToCart } = useContext(CartContext);

  const [minPrice, maxPrice] = priceRange ? priceRange.split("-").map(Number) : [null, null];

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { fetchProducts(); }, [currentPage, selectedCategory, searchTerm, priceRange, sort, inStock]);

  const fetchCategories = async () => {
    const res = await getCategoriesApi();
    if (res?.EC === 0) setCategories(res.categories || []);
  };

  const fetchProducts = async () => {
    setLoading(true);
    const res = await getProductsApi(currentPage, pageSize, selectedCategory || undefined, searchTerm, minPrice, maxPrice, inStock, sort);
    if (res?.EC === 0) {
      setProducts(res.products || []);
      setTotal(res.pagination?.totalProducts || 0);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: "40px 20px", background: "#f9f9f9", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <Title level={1} style={{ textAlign: "center", marginBottom: 40 }}>Cửa hàng trực tuyến</Title>

        <Row gutter={[16, 16]} style={{ marginBottom: 30 }}>
          <Col xs={24} lg={8}>
            <Search placeholder="Tìm tên sản phẩm, mô tả..." allowClear enterButton size="large"
              onSearch={v => { setSearchTerm(v); setCurrentPage(1); }} />
          </Col>
          <Col xs={12} lg={4}>
            <Select placeholder="Danh mục" size="large" allowClear style={{ width: "100%" }}
              onChange={v => { setSelectedCategory(v || ""); setCurrentPage(1); }}>
              <Option value="">Tất cả</Option>
              {categories.map(c => <Option key={c._id} value={c.name}>{c.name}</Option>)}
            </Select>
          </Col>
          <Col xs={12} lg={4}>
            <Select placeholder="Khoảng giá" size="large" allowClear style={{ width: "100%" }}
              onChange={v => { setPriceRange(v); setCurrentPage(1); }}>
              <Option value="0-5000000">Dưới 5 triệu</Option>
              <Option value="5000000-15000000">5 - 15 triệu</Option>
              <Option value="15000000-30000000">15 - 30 triệu</Option>
              <Option value="30000000">Trên 30 triệu</Option>
            </Select>
          </Col>
          <Col xs={12} lg={4}>
            <Select placeholder="Sắp xếp" size="large" defaultValue="newest" style={{ width: "100%" }}
              onChange={v => { setSort(v); setCurrentPage(1); }}>
              <Option value="newest">Mới nhất</Option>
              <Option value="priceAsc">Giá tăng dần</Option>
              <Option value="priceDesc">Giá giảm dần</Option>
              <Option value="nameAsc">Tên A → Z</Option>
            </Select>
          </Col>
          <Col xs={12} lg={4}>
            <Button block size="large" type={inStock ? "primary" : "default"}
              onClick={() => { setInStock(!inStock); setCurrentPage(1); }}>
              Chỉ còn hàng
            </Button>
          </Col>
        </Row>

        <Row gutter={[24, 32]}>
          {loading
            ? [...Array(12)].map((_, i) => <Col key={i} xs={24} sm={12} md={8} lg={6}><Card><Skeleton active /></Card></Col>)
            : products.length === 0
            ? <Col span={24}><Empty description="Không tìm thấy sản phẩm phù hợp" /></Col>
            : products.map(p => (
                <Col key={p._id} xs={24} sm={12} md={8} lg={6}>
                  <Card hoverable style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                    <div style={{ height: 220, background: "#fafafa", borderRadius: 12, overflow: "hidden", margin: "-16px -16px 16px -16px", position: "relative" }}>
<img 
    src={getImageUrl(p.image)} 
    alt={p.name}
    style={{ 
      width: "100%", 
      height: "100%", 
      objectFit: "contain",
      transition: "transform 0.3s ease"
    }}
                      />
                      {p.stock <= 5 && <Tag color="red" style={{ position: "absolute", top: 12, right: 12, fontWeight: "bold" }}>Còn {p.stock}</Tag>}
                    </div>

                    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                      <Title level={4} style={{ margin: "0 0 8px 0" }}>{p.name}</Title>
                      <Tag color="blue" style={{ alignSelf: "flex-start", marginBottom: 8 }}>{p.category}</Tag>
                      <Text strong type="danger" style={{ fontSize: 22, margin: "8px 0" }}>
                        {p.price.toLocaleString("vi-VN")}₫
                      </Text>
                      <Text type="secondary" style={{
                        flex: 1,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        marginBottom: 12
                      }}>
                        {p.description || "Sản phẩm chất lượng cao"}
                      </Text>
                      <Text style={{ color: p.stock > 5 ? "#52c41a" : "#f5222d", fontWeight: "bold", marginBottom: 16 }}>
                        Còn lại: {p.stock} sản phẩm
                      </Text>
                      <Button type="primary" size="large" block icon={<ShoppingCartOutlined />} onClick={() => addToCart(p)}>
                        Thêm vào giỏ hàng
                      </Button>
                    </div>
                  </Card>
                </Col>
              ))}
        </Row>

        {total > pageSize && (
          <div style={{ textAlign: "center", marginTop: 60 }}>
            <Pagination
              current={currentPage}
              total={total}
              pageSize={pageSize}
              onChange={setCurrentPage}
              showTotal={(t, r) => `${r[0]}-${r[1]} của ${t} sản phẩm`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;