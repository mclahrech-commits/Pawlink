import React from 'react'
import '@fontsource/inter'

const Button = ({ text, color, textColor }) => {
  return (
    <button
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
      }}
    >
      {text}
    </button>
  )
}

export default Button