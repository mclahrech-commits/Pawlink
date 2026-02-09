import React from 'react'
import '@fontsource/sail'
import '@fontsource/inter'
const Hero = ({headerFont,header, paragraph,paragraphFont}) => {
  return (
    <>
    <div
  style={{
    
    height: '600vh',
    background: 'linear-gradient(180deg, #DAD7CD 0%, #DAD7CD 50%, rgba(218, 215, 205, 0.5) 100%)',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr 1fr',
          gridTemplateRows: '30vh auto 1fr',
          
  }}
>
      <h1 
      style={
        {
          gridRow:'2',
          fontFamily : headerFont,
          textAlign:'center',
          fontSize: '100px',
          color: '#3A5A40',
          border : '5px',
          
        }
      }>{header}</h1>
      <p style={
        {
          fontFamily : paragraphFont,
          gridRow: '3',
          textAlign: 'center',
          color: '#3A5A40',
        }
      }>{paragraph}</p>
      </div>
      
    
    </>
  )
}

export default Hero