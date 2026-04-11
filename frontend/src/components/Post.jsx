import React from "react";
import { useNavigate } from "react-router-dom";
import { getImageUrl } from "../utils/getImageUrl";

const Post = ({
  _id,
  id,
  tag,
  name,
  price,
  description,
  discount = 0,
  image,
}) => {
  const navigate = useNavigate();
  const productId = _id || id;
  const hasDiscount = discount > 0;
  const finalPrice = hasDiscount
    ? (price * (1 - discount / 100)).toFixed(2)
    : Number(price).toFixed(2);

  const handleTagClick = (e) => {
    e.stopPropagation(); // Prevent triggering parent link
    navigate(`/shop?category=${tag}`);
  };

  const handleCartClick = (e) => {
    e.stopPropagation(); // Prevent navigation to product page
    // Add your addToCart logic here
  };

  return (
    // Changed from <a> to <div> - parent already has <Link> wrapper
    <div style={{ textDecoration: "none", color: "inherit" }}>
      <div
        style={{
          width: "250px",
          minHeight: "350px",
          border: "2px solid #3A5A40",
          borderRadius: "10px",
          overflow: "hidden",
          padding: "10px",
          cursor: "pointer",
        }}
      >
        <img
          src={getImageUrl(image) || "/placeholder.jpg"}
          alt={name}
          style={{
            width: "100%",
            height: "180px",
            objectFit: "cover",
            borderRadius: "10px",
          }}
        />

        {/* Fixed: Use navigate instead of window.location */}
        <span
          onClick={handleTagClick}
          style={{
            backgroundColor: "#3A5A40",
            color: "white",
            borderRadius: "20px",
            padding: "4px 10px",
            fontSize: "12px",
            display: "inline-block",
            marginTop: "8px",
            cursor: "pointer",
          }}
        >
          {tag}
        </span>

        <p
          style={{
            color: "#3A5A40",
            fontWeight: "bold",
            margin: "8px 0 4px 0",
          }}
        >
          {name}
        </p>
        <p style={{ color: "#666", fontSize: "13px", margin: "0 0 8px 0" }}>
          {description}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "8px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {hasDiscount && (
              <span
                style={{
                  textDecoration: "line-through",
                  color: "gray",
                  fontSize: "13px",
                }}
              >
                DZD {price}
              </span>
            )}
            <span style={{ color: "#3A5A40", fontWeight: "bold" }}>
              DZD {finalPrice}
            </span>
          </div>
          <img
            src="/shopping-cart.png"
            alt="add to cart"
            onClick={handleCartClick}
            style={{
              width: "24px",
              height: "24px",
              cursor: "pointer",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Post;
