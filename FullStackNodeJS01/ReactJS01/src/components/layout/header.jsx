import React, { useContext, useState } from 'react';
import { UsergroupAddOutlined, HomeOutlined, SettingOutlined, EditOutlined } from '@ant-design/icons';
import { Menu } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/auth.context.jsx';

const Header = () => {
    const navigate = useNavigate();
    const { auth, setAuth } = useContext(AuthContext);
    const [current, setCurrent] = useState('home');

    const items = [
        {
            label: <Link to="/">Trang chủ</Link>,
            key: 'home',
            icon: <HomeOutlined />,
        },
        ...(auth.isAuthenticated && auth.user.role === 'Admin' ? [
            {
                label: <Link to="/products/manage">Quản lý sản phẩm</Link>,
                key: 'products-manage',
                icon: <EditOutlined />
            },
            {
                label: <Link to="/users">Quản lý User</Link>,
                key: 'users',
                icon: <UsergroupAddOutlined />,
            }
        ] : []),
        {
            label: `Welcome ${auth?.user?.name || auth?.user?.email || "Guest"}`,
            key: 'SubMenu',
            icon: <SettingOutlined />,
            children: [
                ...(auth.isAuthenticated ? [{
                    label: <span onClick={() => {
                        localStorage.removeItem("access_token");
                        setCurrent("home");
                        setAuth({
                            isAuthenticated: false,
                            user: {
                                email: "",
                                name: "",
                                role: ""
                            }
                        });
                        navigate("/");
                    }}>Đăng xuất</span>,
                    key: 'logout',
                }] : [
                    {
                        label: <Link to="/login">Đăng nhập</Link>,
                        key: 'login',           
                    }   
                ]),
            ],
        },
    ];

    const onClick = (e) => {
        setCurrent(e.key);
    };

    return <Menu onClick={onClick} selectedKeys={[current]} mode="horizontal" items={items} />;
};

export default Header;