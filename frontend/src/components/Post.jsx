import React from 'react'

const Post = ({ tag, name, price, description, discount = 0, image }) => {
  const hasDiscount = discount > 0;
  const finalPrice = hasDiscount
    ? (price * (1 - discount / 100)).toFixed(2)
    : Number(price).toFixed(2);

  return (
    <a href='/product/:id' style={{ textDecoration: 'none' }}>
      <div style={{
        width: '250px',
        minHeight: '350px',
        border: '2px solid #3A5A40',
        borderRadius: '10px',
        overflow: 'hidden',
        padding: '10px',
        cursor: 'pointer',
      }}>
        <img src={image} alt={name} style={{
          width: '100%',
          height: '180px',
          objectFit: 'cover',
          borderRadius: '10px',
        }} />

        {/* tag as span, not <a> */}
        <span
          onClick={(e) => { e.preventDefault(); window.location.href = '/product/tag' }}
          style={{
            backgroundColor: '#3A5A40',
            color: 'white',
            borderRadius: '20px',
            padding: '4px 10px',
            fontSize: '12px',
            display: 'inline-block',
            marginTop: '8px',
            cursor: 'pointer',
          }}
        >
          {tag}
        </span>

        <p style={{ color: '#3A5A40', fontWeight: 'bold', margin: '8px 0 4px 0' }}>{name}</p>
        <p style={{ color: '#666', fontSize: '13px', margin: '0 0 8px 0' }}>{description}</p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {hasDiscount && (
              <span style={{ textDecoration: 'line-through', color: 'gray', fontSize: '13px' }}>
                DZD {price}
              </span>
            )}
            <span style={{ color: '#3A5A40', fontWeight: 'bold' }}>DZD {finalPrice}</span>
          </div>
          <img src='/shopping-cart.png' alt='add to cart' style={{
            width: '24px',
            height: '24px',
            cursor: 'pointer',
          }} />
        </div>
      </div>
    </a>
  )
}

export default Post