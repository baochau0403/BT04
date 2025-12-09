import { Outlet } from "react-router-dom";
import Header from "./components/layout/Header";
import axios from "./util/axios.customize";
import { useContext, useEffect } from "react";
import { AuthContext } from "./components/context/auth.context";
import { Spin } from "antd";

function App() {
  const { setAuth, appLoading, setAppLoading } = useContext(AuthContext);

  useEffect(() => {
  const fetchAccount = async () => {
    setAppLoading(true);
    try {
      const res = await axios.get("/v1/api/account");
      if (res?.EC === 0) {
        setAuth({
          isAuthenticated: true,
          user: { email: res.user.email, name: res.user.name, role: res.user.role }
        });
      }
    } catch (err) {
      // BỎ QUA LỖI 401 → vẫn cho vào trang (không bắt buộc login)
      console.log("Chưa đăng nhập hoặc token hết hạn");
    } finally {
      setAppLoading(false);
    }
  };
  fetchAccount();
}, [setAuth, setAppLoading]);

  return appLoading ? (
    <div style={{ position: "fixed", inset: 0, background: "rgba(255,255,255,0.9)", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <Spin size="large" />
    </div>
  ) : (
    <>
      <Header />
      <Outlet />
    </>
  );
}

export default App;