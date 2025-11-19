import React from 'react';
import { Button, Col, Divider, Form, Input, notification, Row } from 'antd';
import { createUserApi } from './../util/api';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';

const RegisterPage = () => {
    const navigate = useNavigate();

    const onFinish = async (values) => {
        const { name, email, password } = values;

        const res = await createUserApi(name, email, password);

        if (res) {
            notification.success({
                message: "CREATE USER",
                description: "Success"
            });
            navigate("/login");
        } else {
            notification.error({
                message: "CREATE USER",
                description: "error"
            });
        }
    };

    return (
        <Row justify={"center"} style={{ marginTop: "30px" }}>
            <Col xs={24} md={16} lg={8}>
                <fieldset
                    style={{
                        padding: "15px",
                        margin: "5px",
                        border: "1px solid #ccc",
                        borderRadius: "5px"
                    }}
                >
                    <legend>Đăng Ký Tài Khoản</legend>

                    <Form
    name="basic"
    onFinish={onFinish}
    autoComplete="off"
    layout='vertical'
>

    {/* EMAIL */}
    <Form.Item
        label="Email"
        name="email"
        rules={[
            { required: true, message: 'Email không được để trống!' },
            { type: "email", message: "Email không hợp lệ!" }
        ]}
    >
        <Input placeholder="Nhập email..." />
    </Form.Item>

    {/* PASSWORD */}
    <Form.Item
        label="Password"
        name="password"
        rules={[
            { required: true, message: 'Password không được để trống!' },
            { min: 6, message: 'Password phải ít nhất 6 ký tự!' },
            {
                validator: (_, value) =>
                    value && value.includes(" ")
                        ? Promise.reject("Password không được chứa khoảng trắng!")
                        : Promise.resolve()
            }
        ]}
    >
        <Input.Password placeholder="Nhập mật khẩu..." />
    </Form.Item>

    {/* CONFIRM PASSWORD */}
    <Form.Item
        label="Confirm Password"
        name="confirmPassword"
        dependencies={["password"]}
        rules={[
            { required: true, message: 'Vui lòng nhập lại mật khẩu!' },
            ({ getFieldValue }) => ({
                validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                        return Promise.resolve();
                    }
                    return Promise.reject("Mật khẩu nhập lại không khớp!");
                }
            })
        ]}
    >
        <Input.Password placeholder="Nhập lại mật khẩu..." />
    </Form.Item>

    {/* NAME */}
    <Form.Item
        label="Name"
        name="name"
        rules={[
            { required: true, message: 'Tên không được để trống!' },
            { min: 2, message: "Tên phải có ít nhất 2 ký tự!" }
        ]}
    >
        <Input placeholder="Nhập tên..." />
    </Form.Item>

    <Form.Item>
        <Button type="primary" htmlType="submit" block>
            Submit
        </Button>
    </Form.Item>
</Form>


                    <Link to={"/"}>
                        <ArrowLeftOutlined /> Quay lại trang chủ
                    </Link>

                    <Divider />

                    <div style={{ textAlign: "center" }}>
                        Đã có tài khoản? <Link to={"/login"}>Đăng nhập</Link>
                    </div>

                </fieldset>
            </Col>
        </Row>
    );
};

export default RegisterPage;
