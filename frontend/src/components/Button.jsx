import React from 'react'
import '@fontsource/inter'

const Button = ({ text, color, textColor }) => {
  return (
    <button
      onMouseEnter={e => {
        e.currentTarget.style.backgroundColor = textColor
        e.currentTarget.style.color = color
      }}
      onMouseLeave={e => {
        e.currentTarget.style.backgroundColor = color
        e.currentTarget.style.color = textColor
      }}
      style={{
        backgroundColor: color,
        fontFamily: 'inter',
        border: '2px solid #3A5A40',
        minWidth: '250px',
        fontSize: '20px',
        borderRadius: '10px',
        cursor: 'pointer',
        padding: '10px 20px',
        color: textColor,
        fontWeight: 'bold',
        transition: 'background-color 0.2s, color 0.2s',
      }}
    >
      {text}
    </button>
  )
}

export default Button