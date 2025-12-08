import { useEffect, useState } from "react";
import { Card, Col, Row, Pagination, Empty, Tag, Input, Select } from "antd";
import { getProductsApi, getCategoriesApi } from "../util/api";

const { Search } = Input;
const { Option } = Select;

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [pageSize] = useState(6);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [currentPage, selectedCategory, searchTerm]);

    const fetchCategories = async () => {
        try {
            const res = await getCategoriesApi();
            if (res && res.EC === 0) {
                setCategories(res.categories || []);
            }
        } catch (error) {
            console.error("Không thể tải danh mục:", error);
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await getProductsApi(currentPage, pageSize, selectedCategory, searchTerm);
            
            if (res && res.EC === 0) {
                setProducts(res.products);
                setTotal(res.pagination.totalProducts);
            }
        } catch (error) {
            console.error("Không thể tải sản phẩm:", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCategoryChange = (value) => {
        setSelectedCategory(value);
        setCurrentPage(1);
    };

    const handleSearch = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    return (
        <div style={{ padding: '30px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: 30, color: '#1890ff' }}>
                Danh sách sản phẩm
            </h1>
            
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                <Col xs={24} md={12}>
                    <Search
                        placeholder="Tìm kiếm sản phẩm..."
                        allowClear
                        onSearch={handleSearch}
                        size="large"
                        style={{ width: '100%' }}
                    />
                </Col>
                <Col xs={24} md={12}>
                    <Select
                        placeholder="Chọn danh mục"
                        size="large"
                        style={{ width: '100%' }}
                        onChange={handleCategoryChange}
                        allowClear
                        value={selectedCategory || undefined}
                    >
                        <Option value="">Tất cả danh mục</Option>
                        {categories.map(cat => (
                            <Option key={cat._id} value={cat.name}>
                                {cat.name} ({cat.productCount})
                            </Option>
                        ))}
                    </Select>
                </Col>
            </Row>

            <Row gutter={[16, 16]}>
                {products.length === 0 && !loading ? (
                    <Col span={24}>
                        <Empty 
                            description="Không có sản phẩm nào"
                            style={{ marginTop: 50 }}
                        />
                    </Col>
                ) : (
                    products.map((product) => (
                        <Col xs={24} sm={12} md={8} lg={8} key={product._id}>
                            <Card
                                hoverable
                                loading={loading}
                                cover={
                                    <img
                                        alt={product.name}
                                        src={product.image ? `http://localhost:8080${product.image}` : 'https://via.placeholder.com/300'}
                                        style={{ height: 200, objectFit: 'cover' }}
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/300?text=No+Image';
                                        }}
                                    />
                                }
                                style={{ height: '100%' }}
                            >
                                <Card.Meta
                                    title={<div style={{ fontSize: 16, fontWeight: 'bold' }}>{product.name}</div>}
                                    description={
                                        <>
                                            <p style={{ 
                                                fontSize: '20px', 
                                                color: '#f5222d', 
                                                fontWeight: 'bold',
                                                margin: '10px 0'
                                            }}>
                                                {product.price.toLocaleString('vi-VN')} đ
                                            </p>
                                            <Tag color="blue">{product.category}</Tag>
                                            <p style={{ 
                                                marginTop: 10,
                                                color: '#666',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                minHeight: 40
                                            }}>
                                                {product.description || 'Chưa có mô tả'}
                                            </p>
                                            <p style={{ color: '#52c41a', marginTop: 10 }}>
                                                Còn lại: {product.stock}
                                            </p>
                                        </>
                                    }
                                />
                            </Card>
                        </Col>
                    ))
                )}
            </Row>

            {products.length > 0 && (
                <div style={{ 
                    textAlign: 'center', 
                    marginTop: 40,
                    padding: '20px 0'
                }}>
                    <Pagination
                        current={currentPage}
                        total={total}
                        pageSize={pageSize}
                        onChange={handlePageChange}
                        showSizeChanger={false}
                        showTotal={(total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total} sản phẩm`}
                        size="default"
                    />
                </div>
            )}
        </div>
    );
};

export default HomePage;