import React from 'react'
import '@fontsource/inter' 
const Button = ({text,color,textColor}) => {
  return (
    <div>
    <button style={{
        backgroundColor:color,
        position: 'absolute',
         fontFamily:'inter',
         border:'2px solid #3A5A40 ',
         minWidth:'150px',
         fontSize:'10px',
         borderRadius:'10px',
         cursor:'pointer',
         padding:'10px 20px',
         margin:'20px',
         marginLeft:'60px',
         color:textColor,
         fontWeight:'bold',


      
         


    }}>
{text}
    </button>
    </div>
  )
  
}

export default Button