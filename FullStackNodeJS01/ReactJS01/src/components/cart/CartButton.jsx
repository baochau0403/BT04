import React, { useState, useContext } from "react";
import { ShoppingCartOutlined, DeleteOutlined, MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { Badge, Button, Drawer, InputNumber, Checkbox, Space, Typography, Image, Row, Col } from "antd";
import { CartContext } from "../context/CartContext.jsx";

const { Text, Title } = Typography;

const CartButton = () => {
  const { cart, removeFromCart, updateQuantity, toggleSelect, selectAll } = useContext(CartContext);
  const [open, setOpen] = useState(false);

  const selectedItems = cart.filter((p) => p.selected);
  const totalPrice = selectedItems.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const allSelected = cart.length > 0 && selectedItems.length === cart.length;

  return (
    <>
      <Badge count={cart.length} offset={[5, -5]} style={{ background: "#f5222d" }}>
        <Button type="primary" icon={<ShoppingCartOutlined />} onClick={() => setOpen(true)}>
          Giỏ hàng
        </Button>
      </Badge>

      <Drawer
        title={<Title level={4} style={{ margin: 0 }}>Giỏ hàng của bạn</Title>}
        placement="right"
        width={500}
        onClose={() => setOpen(false)}
        open={open}
        bodyStyle={{ padding: 0 }}
      >
        {cart.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: "#888" }}>
            <ShoppingCartOutlined style={{ fontSize: 60, color: "#ccc" }} />
            <p>Chưa có sản phẩm</p>
          </div>
        ) : (
          <>
            <div style={{ padding: 16, background: "#f7f7f7", borderBottom: "1px solid #eee" }}>
              <Checkbox
                checked={allSelected}
                indeterminate={selectedItems.length > 0 && !allSelected}
                onChange={(e) => selectAll(e.target.checked)}
              >
                Chọn tất cả ({selectedItems.length}/{cart.length})
              </Checkbox>
            </div>

            <div style={{ maxHeight: "70vh", overflowY: "auto", padding: 12 }}>
              {cart.map((p) => (
                <div key={p._id} style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                  <Row gutter={12} align="middle">
                    <Col>
                      <Checkbox checked={p.selected} onChange={() => toggleSelect(p._id)} />
                    </Col>
                    <Col>
                      <Image
                        src={p.image}
                        width={80}
                        height={80}
                        style={{ objectFit: "cover", borderRadius: 6 }}
                        preview={false}
                      />
                    </Col>
                    <Col flex="1">
                      <Text strong ellipsis>{p.name}</Text>
                      <Text type="danger" strong style={{ display: "block", marginBottom: 8 }}>
                        {p.price.toLocaleString("vi-VN")} ₫
                      </Text>

                      <Space>
                        <InputNumber
                          min={1}
                          value={p.quantity}
                          onChange={(v) => updateQuantity(p._id, v)}
                          controls={{ upIcon: <PlusOutlined />, downIcon: <MinusOutlined /> }}
                          size="small"
                        />
                        <Button danger size="small" icon={<DeleteOutlined />} onClick={() => removeFromCart(p._id)}>
                          Xóa
                        </Button>
                      </Space>
                    </Col>
                  </Row>
                </div>
              ))}
            </div>

            <div style={{ padding: 16, borderTop: "1px solid #eee" }}>
              <Row justify="space-between" style={{ marginBottom: 10 }}>
                <Text strong>Tổng thanh toán ({selectedItems.length} sản phẩm):</Text>
                <Text type="danger" strong style={{ fontSize: 18 }}>
                  {totalPrice.toLocaleString("vi-VN")} ₫
                </Text>
              </Row>
              <Button type="primary" size="large" block disabled={!selectedItems.length}>
                Thanh toán ngay
              </Button>
            </div>
          </>
        )}
      </Drawer>
    </>
  );
};

export default CartButton;
