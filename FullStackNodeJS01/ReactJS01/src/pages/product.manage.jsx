import { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, InputNumber, Select, Upload, message, Popconfirm, Image } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from "@ant-design/icons";
import { getProductsApi, getCategoriesApi, createProductApi, updateProductApi, deleteProductApi } from "../util/api";

const { TextArea } = Input;
const { Option } = Select;

const ProductManagePage = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [form] = Form.useForm();
    const [imageFile, setImageFile] = useState(null);
    const [imageUrl, setImageUrl] = useState('');

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        const res = await getProductsApi(1, 100);
        if (res?.EC === 0) {
            setProducts(res.products);
        }
        setLoading(false);
    };

    const fetchCategories = async () => {
        const res = await getCategoriesApi();
        if (res?.EC === 0) {
            setCategories(res.categories);
        }
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setImageFile(null);
        setImageUrl('');
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setImageUrl(product.image ? `http://localhost:8080${product.image}` : '');
        setImageFile(null);
        form.setFieldsValue({
            name: product.name,
            price: product.price,
            description: product.description,
            category: product.category,
            stock: product.stock
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        const res = await deleteProductApi(id);
        if (res?.EC === 0) {
            message.success('Xóa sản phẩm thành công');
            fetchProducts();
        } else {
            message.error(res?.EM || 'Xóa sản phẩm thất bại');
        }
    };

    const handleImageChange = (info) => {
        const file = info.file.originFileObj || info.file;
        setImageFile(file);
        
        const reader = new FileReader();
        reader.onload = (e) => {
            setImageUrl(e.target.result);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (values) => {
        const formData = new FormData();
        formData.append('name', values.name);
        formData.append('price', values.price);
        formData.append('description', values.description || '');
        formData.append('category', values.category);
        formData.append('stock', values.stock || 0);
        
        if (imageFile) {
            formData.append('image', imageFile);
        }

        let res;
        if (editingProduct) {
            res = await updateProductApi(editingProduct._id, formData);
        } else {
            res = await createProductApi(formData);
        }

        if (res?.EC === 0) {
            message.success(editingProduct ? 'Cập nhật thành công' : 'Thêm sản phẩm thành công');
            setIsModalOpen(false);
            fetchProducts();
        } else {
            message.error(res?.EM || 'Có lỗi xảy ra');
        }
    };

    const columns = [
        {
            title: 'Ảnh',
            dataIndex: 'image',
            key: 'image',
            width: 100,
            render: (image) => image ? (
                <Image
                    width={60}
                    src={`http://localhost:8080${image}`}
                    fallback="https://via.placeholder.com/60"
                />
            ) : (
                <div style={{ width: 60, height: 60, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    No Image
                </div>
            )
        },
        {
            title: 'Tên sản phẩm',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Giá',
            dataIndex: 'price',
            key: 'price',
            render: (price) => `${price.toLocaleString('vi-VN')} đ`
        },
        {
            title: 'Danh mục',
            dataIndex: 'category',
            key: 'category',
        },
        {
            title: 'Tồn kho',
            dataIndex: 'stock',
            key: 'stock',
        },
        {
            title: 'Hành động',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <>
                    <Button 
                        type="link" 
                        icon={<EditOutlined />} 
                        onClick={() => handleEdit(record)}
                    >
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Xóa sản phẩm"
                        description="Bạn có chắc muốn xóa sản phẩm này?"
                        onConfirm={() => handleDelete(record._id)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Button type="link" danger icon={<DeleteOutlined />}>
                            Xóa
                        </Button>
                    </Popconfirm>
                </>
            ),
        },
    ];

    return (
        <div style={{ padding: 30 }}>
            <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between' }}>
                <h2>Quản lý sản phẩm</h2>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    Thêm sản phẩm
                </Button>
            </div>

            <Table
                bordered
                loading={loading}
                dataSource={products}
                columns={columns}
                rowKey="_id"
                pagination={{ pageSize: 10 }}
            />

            <Modal
                title={editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={600}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        label="Tên sản phẩm"
                        name="name"
                        rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm' }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label="Giá"
                        name="price"
                        rules={[{ required: true, message: 'Vui lòng nhập giá' }]}
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={value => value.replace(/\$\s?|(,*)/g, '')}
                        />
                    </Form.Item>

                    <Form.Item
                        label="Danh mục"
                        name="category"
                        rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}
                    >
                        <Select>
                            {categories.map(cat => (
                                <Option key={cat._id} value={cat.name}>{cat.name}</Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        label="Mô tả"
                        name="description"
                    >
                        <TextArea rows={3} />
                    </Form.Item>

                    <Form.Item
                        label="Số lượng"
                        name="stock"
                    >
                        <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>

                    <Form.Item label="Ảnh sản phẩm">
                        <Upload
                            maxCount={1}
                            beforeUpload={() => false}
                            onChange={handleImageChange}
                            listType="picture"
                        >
                            <Button icon={<UploadOutlined />}>Chọn ảnh</Button>
                        </Upload>
                        {imageUrl && (
                            <Image
                                src={imageUrl}
                                alt="Preview"
                                style={{ marginTop: 10, maxWidth: 200 }}
                            />
                        )}
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" style={{ marginRight: 10 }}>
                            {editingProduct ? 'Cập nhật' : 'Thêm'}
                        </Button>
                        <Button onClick={() => setIsModalOpen(false)}>
                            Hủy
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default ProductManagePage;