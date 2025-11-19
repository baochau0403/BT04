import React from "react";

const ProductListItem = ({ product }) => (
  <div style={{ border: "1px solid #ccc", margin: 10, padding: 10 }}>
    <img src={product.imageUrl} alt={product.name} width={100} />
    <h3>{product.name}</h3>
    <p>${product.price}</p>
  </div>
);

export default ProductListItem;
