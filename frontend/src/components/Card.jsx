import React from "react";

const Card = ({ image, title, description }) => {
  return (
    <div className="rounded-xl shadow-md p-6 w-80" style={{ backgroundColor: 'white' }}>
      <div className="flex flex-col mb-4">
        <img
          src={image}
          alt='icon'
          className="w-14 h-14 rounded-full object-cover mb-4"
        />
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <p>{description}</p>
      </div>
      <a href="#" style={{
        color: '#3A5A40',
        fontWeight: 'bold',
        fontSize: '14px',
        textDecoration: 'none',
        cursor: 'pointer',
      }}>
        Learn More →
      </a>
    </div>
  );
};

export default Card;