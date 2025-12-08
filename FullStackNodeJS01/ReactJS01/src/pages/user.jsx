import { useEffect, useState } from "react";
import { getUsersApi } from "../util/api";

const UserPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getUsersApi()
            .then(res => {
                if (res?.EC === 0) {
                    setUsers(res.users || []);
                }
                setLoading(false);
            })
            .catch(() => {
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div style={{ padding: 30, fontSize: 20 }}>
                Đang tải dữ liệu...
            </div>
        );
    }

    return (
        <div style={{ padding: 30 }}>
            <h1 style={{ color: '#1890ff' }}>Quản lý người dùng</h1>
            <p style={{ fontSize: 18 }}>Tổng số: <strong>{users.length}</strong> người dùng</p>
            
            {users.length === 0 ? (
                <p style={{ color: 'red' }}>Không có dữ liệu</p>
            ) : (
                <table style={{ 
                    width: '100%', 
                    borderCollapse: 'collapse',
                    marginTop: 20,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    <thead>
                        <tr style={{ backgroundColor: '#1890ff', color: 'white' }}>
                            <th style={{ border: '1px solid #ddd', padding: 12, textAlign: 'left' }}>ID</th>
                            <th style={{ border: '1px solid #ddd', padding: 12, textAlign: 'left' }}>Tên</th>
                            <th style={{ border: '1px solid #ddd', padding: 12, textAlign: 'left' }}>Email</th>
                            <th style={{ border: '1px solid #ddd', padding: 12, textAlign: 'left' }}>Vai trò</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user, index) => (
                            <tr key={user.id} style={{ 
                                backgroundColor: index % 2 === 0 ? '#fafafa' : 'white' 
                            }}>
                                <td style={{ border: '1px solid #ddd', padding: 10 }}>
                                    {user.id?.slice(0, 8)}...
                                </td>
                                <td style={{ border: '1px solid #ddd', padding: 10 }}>
                                    <strong>{user.name || 'Chưa có tên'}</strong>
                                </td>
                                <td style={{ border: '1px solid #ddd', padding: 10 }}>
                                    {user.email}
                                </td>
                                <td style={{ border: '1px solid #ddd', padding: 10 }}>
                                    <span style={{
                                        padding: '4px 12px',
                                        borderRadius: 4,
                                        backgroundColor: user.role === 'Admin' ? '#ff4d4f' : '#52c41a',
                                        color: 'white',
                                        fontWeight: 'bold'
                                    }}>
                                        {user.role}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default UserPage;