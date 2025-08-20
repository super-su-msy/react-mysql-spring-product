import React from "react";

function formatPrice(n) {
  if (n == null) return "";
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(Number(n)); }
  catch { return `$${Number(n).toFixed(2)}`; }
}

export default function ProductCard({ product, onClick }) {
  const img = product.imageUrl || (product.images?.[0]) || "https://via.placeholder.com/400x400?text=No+Image";
  return (
    <div className="product-card h-100" role="button" onClick={onClick}>
      <div className="product-thumb ratio ratio-1x1 bg-light">
        {/* Wrapper preserves square aspect; image fills & crops */}
        <img
          src={img}
          alt={product.title}
          loading="lazy"
          className="product-img"
        />
      </div>
      <div className="p-2">
        <div className="product-title" title={product.title}>
          {product.title}
        </div>
        <div className="product-price">
          {formatPrice(product.price)}
        </div>
        {product.quantity != null && (
          <div className="product-subtle">Min order: {product.quantity}</div>
        )}
      </div>
    </div>
  );
}