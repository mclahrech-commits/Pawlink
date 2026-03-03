import React from "react";

const TestimonialCard = ({ image, name, date, review, rating }) => {
  return (
    <div className=" rounded-xl shadow-md p-6 w-80" style={{
      backgroundColor: '#A3B18A',
    }
    }>
      
      <div className="flex items-center gap-4 mb-4">
        <img
          src={image}
          alt={name}
          className="w-14 h-14 rounded-full object-cover"
        />

        <div>
          <h3 className="font-semibold text-lg">{name}</h3>
          <p className="text-sm text-gray-600">{date}</p>
        </div>
      </div>

      <p className="text-gray-700 mb-4">"{review}"</p>

      <div className="flex gap-1 text-green-700">
        {Array.from({ length: rating }).map((_, index) => (
          <span key={index}>★</span>
        ))}
      </div>
    </div>
  );
};

export default TestimonialCard;
