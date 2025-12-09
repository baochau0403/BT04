import { useContext } from "react";
import { CartContext } from "../components/context/CartContext";

export default function CartPage() {

    const {
        cart, updateQuantity, toggleCheck,
        removeItem, removeSelected, totalPrice
    } = useContext(CartContext);

    return (
        <div style={{ padding: 20 }}>
            <h2>🛒 Giỏ hàng</h2>

            {cart.length === 0 && <p>Giỏ hàng trống!</p>}

            {cart.map(item => (
                <div key={item._id} style={{ display:"flex", alignItems:"center", marginBottom:10 }}>
                    
                    <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => toggleCheck(item._id)}
                    />

                    <span style={{ width:150, marginLeft:10 }}>{item.name}</span>
                    <span style={{ width:100 }}>{item.price.toLocaleString()}đ</span>

                    <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item._id, +e.target.value)}
                        style={{ width:50, marginLeft:10 }}
                    />

                    <button onClick={() => removeItem(item._id)} style={{ marginLeft:20 }}>
                        ❌ Xóa
                    </button>
                </div>
            ))}

            {cart.length > 0 && (
                <>
                    <h3>Tổng thanh toán: {totalPrice.toLocaleString()} đ</h3>
                    
                    <button
                        disabled={totalPrice === 0}
                        style={{ background:"green", color:"#fff", padding:"8px 15px" }}
                        onClick={() => alert("Thanh toán thành công!")}
                    >
                        Thanh toán sản phẩm đã chọn
                    </button>

                    <button style={{ marginLeft:20 }} onClick={removeSelected}>
                        🗑 Xóa sản phẩm đã chọn
                    </button>
                </>
            )}
        </div>
    );
}
