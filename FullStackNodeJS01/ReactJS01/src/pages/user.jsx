import { notification, Table, Tag } from "antd";
import { useEffect, useState } from "react";
import { getUsersApi } from "../util/api";

const UserPage = () => {
    const [dataSource, setDataSource] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const res = await getUsersApi();
                
                if (res && res.EC === 0) {
                    setDataSource(res.users || []);
                } else {
                    setDataSource([]);
                    notification.error({
                        message: "Lấy danh sách user thất bại",
                        description: res?.EM || "Không lấy được dữ liệu người dùng",
                    });
                }
            } catch (error) {
                setDataSource([]);
                notification.error({
                    message: "Lỗi kết nối",
                    description: error.message || "Có lỗi xảy ra khi lấy dữ liệu",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const columns = [
        { 
            title: 'ID', 
            dataIndex: 'id',
            key: 'id',
            render: (text) => text?.slice(0, 8) + '...'
        },
        { 
            title: 'Email', 
            dataIndex: 'email', 
            key: 'email' 
        },
        { 
            title: 'Name', 
            dataIndex: 'name', 
            key: 'name' 
        },
        { 
            title: 'Role', 
            dataIndex: 'role', 
            key: 'role',
            render: (role) => (
                <Tag color={role === 'Admin' ? 'red' : 'blue'}>
                    {role}
                </Tag>
            )
        },
    ];

    return (
        <div style={{ padding: 30 }}>
            <h2>Quản lý người dùng</h2>
            <Table
                bordered
                loading={loading}
                dataSource={dataSource}
                columns={columns}
                rowKey="id"
                pagination={{
                    pageSize: 10,
                    showTotal: (total) => `Tổng ${total} người dùng`
                }}
            />
        </div>
    );
};

export default UserPage;