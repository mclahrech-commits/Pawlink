import React from 'react'
import Hero from '../components/Hero'
import '@fontsource/sail'
import '@fontsource/inter'
import Button from '../components/Button'
const HomePage = () => {
  
  return (
    <>
    
    <div
      style={{
        position: 'relative',  
        width: '100%',
        height: '600vh',       
        backgroundColor: '#DAD7CD',
      }}
    >
    
  
    <Hero header={'Pawlink'} headerFont={'sail'} paragraphFont={'inter'} paragraph={'more than pets, they are family'}/>
    <div style={{
      display:'flex',
      gap:'160px',
      position:'absolute',

    }}>
    <Button text={"Adopt a Freind ->"} color={"#3A5A40"} textColor={'#DAD7CD'}/>
    <Button text={"Shop Essentials ->"} color={'#DAD7CD'} textColor={'#3A5A40'}/>
    </div>
    </div>
    </>
  )
}

export default HomePage