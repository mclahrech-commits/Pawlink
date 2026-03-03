import React from 'react'
import '@fontsource/sail'
import '@fontsource/inter'

const Hero = ({ headerFont, header, paragraph, paragraphFont }) => {
  return (
    <div style={{ width: '100%' }}>
      <h1
        style={{
          fontFamily: headerFont,
          fontSize: '100px',
          color: '#3A5A40',
          margin: '0 0 8px 0',
        }}
      >
        {header}
      </h1>
      <p
        style={{
          fontFamily: paragraphFont,
          color: '#3A5A40',
          margin: 0,
        }}
      >
        {paragraph}
      </p>
    </div>
  )
}

export default Hero