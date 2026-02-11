import React from 'react'
import '@fontsource/inter' 
const Navbar = () => {
  return (
    <div style={{
        display:'flex',
        backgroundColor:'#3A5A40',
        width:'550px',
        maxWidth:'750px',
        height: '50px',
        maxHeight:'100px',
        borderRadius:'100px',
        alignSelf:'center',
        padding: '0 20px',
        margin :'10px auto',
        position:'sticky',
        top:'50px',
        opacity: '80%',
        zIndex:1000,

    }}>
        <img src='../images/logo.jpg' alt='logo' style={{
            height:'40px',
            width:'40px',
            margin : '5px',
            borderRadius:'50px'
        }}></img>
        <p style={{
          display: 'flex',
          alignSelf: 'center',
          padding: '2px',
          fontFamily: 'inter',
          fontWeight: 'bold',
          color: '#DAD7CD',
        }}>Pawlink</p>
        <button style={{
          display: 'flex',
          alignSelf: 'center',
          padding: '15px',
          fontFamily: 'inter',
          cursor: 'pointer',
          color: '#DAD7CD',
        }}>Home</button>
        <button style={{
          display: 'flex',
          alignSelf: 'center',
          padding: '15px',
          fontFamily: 'inter',
          cursor:'pointer',
          color: '#DAD7CD',
        }}>About</button>
        <button style={{
          display: 'flex',
          alignSelf: 'center',
          padding: '15px',
          fontFamily: 'inter',
          cursor:'pointer',
          color: '#DAD7CD',
        }}>Services</button>
        <button style={{
          display: 'flex',
          alignSelf: 'center',
          padding: '15px',
          fontFamily: 'inter',
          cursor:'pointer',
          color: '#DAD7CD',
        }}>Shop</button>
        <button style={{
          border: 'none',
          backgroundColor: '#588157',
          borderRadius:'50px',
          width:'90px',
          padding:'10px 20px',
          color: '#DAD7CD',
          height:'39px',
          display:'flex',
          alignSelf:'center',
          justifyContent: 'center',
          alignItems:'center',
          cursor:'pointer',
          

        }}>Login</button>




    </div>
  )
}

export default Navbar