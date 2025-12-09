export const getImageUrl = (img) => {
  if (!img) return "https://via.placeholder.com/300x300.png?text=No+Image";
  
  if (img.startsWith("/images/products/")) {
    return `http://localhost:8080${img}`;
  }
  
  return `http://localhost:8080/images/products/${img}`;
};