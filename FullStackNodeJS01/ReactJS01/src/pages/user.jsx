import {notification, Table} from "antd";
import { useEffect, useState} from "react";
import { getUsersApi } from "../util/api";
const UserPage = () => {
    const [dataSource, setDataSource] = useState([]);
    useEffect(() => {
        const fetchUsers = async () => {
            const res = await getUsersApi();
            if (!res?.message) {
                setDataSource(res)
            } else {
                notification.error({
                    message: "Unauthorized",
                    description: res.message,
                })
            }
        }
        fetchUsers();
    }, []);
    const columns = [
        {   
        title: 'ID',
        dataIndex: '_id'
        },
        {
        title: 'Email',
        dataIndex: 'email',
        },
        {
        title: 'Name',
        dataIndex: 'name',
        },
        {
            title: 'Role',
            dataIndex: 'role',
        }
    ];
        return (
            <div style={{ padding : 30}}>
                <Table
                bordered
                dataSource={dataSource} columns={columns} 
                rowKey={"_id"}/>
            </div>
        )
}
export default UserPage;