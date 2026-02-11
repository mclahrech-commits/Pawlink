import React from 'react'
import '@fontsource/inter'
const Footer = () => {
  return (
    <div
    style={{
        backgroundColor:'#3A5A40',
        minHeight:'550px',

    }}>
        <div style={{
            display:'flex',
            flexDirection:'column',
            gap:'20px',
            padding:'50px',
        }}>
            <div style={{
                display:'flex',
                position: 'absolute',
                gap:'20px',
                
            }}>
            <img src="/public/logo.png" alt="logo" style={{
                height:'64px',
                width:'64px',
                borderRadius:'50px',
            }}></img>
            <p style={{
                alignContent:'center',
                color:'#DAD7CD',
                fontWeight:'bold',
                fontFamily:'inter',
            }}>Pawlink</p>
            </div>
            <input type="Enter your Email" style={{
                border:'2px solid '
            }}/>

        </div>

    </div>
  )
}

export default Footer