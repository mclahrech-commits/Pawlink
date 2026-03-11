import React from 'react'
import Hero from '../components/Hero'
import '@fontsource/sail'
import '@fontsource/inter'
import Button from '../components/Button'
import TestimonialCard from '../components/TestimonialCard'
import Card from '../components/Card'
import Post from '../components/Post'

const products = [
  { tag: "New", name: "Organic Dog Food", price: 29.99, description: "All-natural grain-free formula for adult dogs.", discount: 0, image: "/dogfood.jpg" },
  { tag: "Sale", name: "Cat Scratching Post", price: 49.99, description: "Durable sisal rope scratching post with toy.", discount: 20, image: "/scratchingpost.jpg" },
  { tag: "Popular", name: "Pet Carrier Bag", price: 39.99, description: "Lightweight and breathable travel bag for small pets.", discount: 0, image: "/carrier.jpg" },
  { tag: "New", name: "Dog Chew Toys Set", price: 19.99, description: "Set of 5 durable chew toys for aggressive chewers.", discount: 10, image: "/toys.jpg" },
  { tag: "Sale", name: "Cat Litter Box", price: 34.99, description: "Self-cleaning litter box with odor control filter.", discount: 15, image: "/litterbox.jpg" },
  { tag: "Popular", name: "Pet Grooming Kit", price: 44.99, description: "Complete grooming set with brush, comb, and nail clipper.", discount: 0, image: "/grooming.jpg" },
  { tag: "New", name: "Dog Collar & Leash", price: 24.99, description: "Adjustable waterproof collar and leash set.", discount: 0, image: "/collar.jpg" },
  { tag: "Sale", name: "Vitamin Supplements", price: 17.99, description: "Daily multivitamins to boost your pet's immune system.", discount: 25, image: "/vitamins.jpg" },
];

const testimonials = [
  { image: "/dog1.jpg", name: "Luna", date: "Adopted Dec 2024", review: "Finding Luna through Pawlink was the best decision we ever made.", rating: 5 },
  { image: "/dog2.jpg", name: "Max", date: "Adopted Jan 2025", review: "Max changed our lives.", rating: 4 },
  { image: "/dog3.jpg", name: "Bella", date: "Adopted Feb 2025", review: "Bella is the sweetest dog ever.", rating: 5 },
  { image: "/dog4.jpg", name: "Rocky", date: "Adopted March 2025", review: "Rocky completed our family.", rating: 5 },
];

const offerings = [
  { image: "/heartIcon.png", title: "Adoption Counseling", description: "Expert guidance to help you find the perfect pet match for your family and lifestyle needs." },
  { image: "/stethoscope.png", title: "Veterinary Care", description: "Comprehensive health checkups and medical support to ensure your pet stays healthy and happy." },
  { image: "/training.png", title: "Pet Training", description: "Professional training programs to help your pet develop good behavior and social skills." },
  { image: "/cut.png", title: "Grooming Services", description: "Premium grooming care to keep your pet looking and feeling their absolute best." },
  { image: "/food.png", title: "Nutrition Guidance", description: "Personalized dietary plans and nutrition advice tailored to your pet's specific needs." },
  { image: "/safe.png", title: "Lifetime Support", description: "Ongoing assistance and resources throughout your entire journey as a pet parent." },
];

const HomePage = () => {
  return (
    <>
      <style>{`
  .hide-scrollbar::-webkit-scrollbar { display: none; }
  body::-webkit-scrollbar { display: none; }
  body { scrollbar-width: none; overflow-x: hidden; }
  .post-card {
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    cursor: pointer;
  }
  .post-card:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  }
`}</style>

     {/* Hero Section */}
<div style={{
  width: '100%', minHeight: '400px', backgroundColor: '#DAD7CD',
  display: 'flex', flexDirection: 'row', alignItems: 'center',
  justifyContent: 'space-between', padding: '40px 60px', boxSizing: 'border-box',
}}>
  {/* Left - text and buttons */}
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1 }}>
    <Hero header={'Pawlink'} headerFont={'sail'} paragraphFont={'inter'} paragraph={'more than pets, they are family'} />
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '20px', marginTop: '20px', flexWrap: 'wrap' }}>
      <Button text={"Adopt a Friend →"} color={"#3A5A40"} textColor={'#DAD7CD'} />
      <Button text={"Shop Essentials →"} color={'#DAD7CD'} textColor={'#3A5A40'}  />
      
    </div>
  </div>

  {/* Right - image */}
  <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
    <img src='/SideHero.jpg' alt='hero' style={{
      width: '100%',
      maxWidth: '450px',
      height: '400px',
      objectFit: 'cover',
      borderRadius: '20px',
      marginTop:'20px',
    }} />
  </div>
</div>

      {/* Social Proof */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '20px 60px' }}>
        <img src='/animals.png' alt='animals' style={{ width: '80px', height: '80px', objectFit: 'contain', mixBlendMode: 'multiply' }} />
        <p style={{ color: '#3A5A40', margin: 0 }}>Join 2,400+ happy families</p>
      </div>

      {/* Testimonial Cards */}
      <div className="hide-scrollbar" style={{ display: 'flex', gap: '24px', overflowX: 'auto', padding: '20px 60px', marginTop: '20px', scrollbarWidth: 'none' }}>
        {testimonials.map((item, index) => (
          <div key={index} style={{ flex: '0 0 auto' }}>
            <TestimonialCard {...item} />
          </div>
        ))}
      </div>

      {/* Our Mission Section */}
      <div style={{ padding: '20px 60px' }}>
        <button onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2d4431'}
  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#3A5A40'}
  style={{ backgroundColor: '#3A5A40', padding: '12px 24px', borderRadius: '20px', border: 'none', color: 'white', fontFamily: 'inter', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', transition: 'background-color 0.2s', }}>
          Our Mission
        </button>
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '60px', marginTop: '20px' }}>
          <div style={{ flex: 1 }}>
            <p style={{ color: '#3A5A40', fontSize: '3rem', fontWeight: 'bolder', margin: '0 0 20px 0', lineHeight: '1.2' }}>Where Every Paw Finds a Home</p>
            <p style={{ color: '#3A5A40', margin: '0 0 16px 0', lineHeight: '1.6' }}>At Pawlink, we believe every pet deserves a loving home and every family deserves the joy of a furry companion. Our mission goes beyond simple adoption-we create lasting bonds between pets and people.</p>
            <p style={{ color: '#3A5A40', margin: '0 0 16px 0', lineHeight: '1.6' }}>With over 15 years of experience, our dedicated team provides comprehensive support throughout your pet parenting journey. From the first meeting to lifelong care, we're here for you and your new family member.</p>
            <p style={{ color: '#3A5A40', margin: 0, lineHeight: '1.6' }}>We also offer premium pet supplies and services to ensure your companion receives the best care possible. Because at Pawlink, pets aren't just animals-they're family.</p>
          </div>
          <div style={{ flex: 1 }}>
            <img src='/ourMission.jpg' alt='Our mission' style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: '20px' }} />
          </div>
        </div>
      </div>

      {/* What We Offer */}
      <div style={{ padding: '40px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <button
  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2d4431'}
  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#3A5A40'}
  style={{ backgroundColor: '#3A5A40', padding: '12px 24px', borderRadius: '20px', border: 'none', color: 'white', fontFamily: 'inter', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', transition: 'background-color 0.2s' }}>
  What We Offer
</button>
        <p style={{ color: '#3A5A40', fontSize: '3rem', fontWeight: 'bolder', margin: '20px 0 0 0', lineHeight: '1.2' }}>Complete Care & Support</p>
        <p style={{ color: '#3A5A40', fontSize: '1rem', margin: '16px 0 0 0', lineHeight: '1.6', maxWidth: '600px' }}>Everything your pet needs, all in one place.</p>
      </div>

      {/* Offerings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', padding: '0 60px 60px 60px' }}>
        {offerings.map((item, index) => (
          <Card key={index} {...item} />
        ))}
      </div>

      {/* Essential Pet Supplies Header */}
      <div style={{
        backgroundColor: 'white',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 60px',
        marginTop: '10px',
      }}>
        <h1 style={{ color: '#3A5A40', margin: 0, fontSize: '60px', fontWeight: 'bold' }}>
          Essential Pet Supplies
        </h1>
        <a href='' style={{ cursor: 'pointer', color: '#3A5A40', fontFamily: 'inter', fontSize: '20px', textDecoration: 'none', whiteSpace: 'nowrap' }}>
          View All Products →
        </a>
      </div>

      {/* Products Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', padding: '20px 60px 60px 60px', backgroundColor: 'white' }}>
  {products.slice(0, 8).map((item, index) => (
    <div key={index} className="post-card">
      <Post {...item} />
    </div>
  ))}
</div>
      {/* Family Banner */}
      <div style={{ position: 'relative', width: '100%', height: '400px', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: "url('/family.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.6,
        }} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '0 60px', flex: 1 }}>
          <h2 style={{ color: 'white', fontSize: '3rem', fontWeight: 'bold', margin: '0 0 20px 0', textShadow: '0 2px 8px rgba(0,0,0,0.4)', lineHeight: '1.2' }}>
            Ready to Welcome a<br />New Family Member?
          </h2>
          <a href='/home' style={{ textDecoration: 'none' }}>
            <div style={{
              backgroundColor: 'white',
              color: '#3A5A40',
              padding: '15px 20px',
              fontFamily: 'inter',
              borderRadius: '30px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '20px',
              cursor: 'pointer',
            }}>
              <p style={{ margin: 0 }}>Start Your Journey</p>
              <span style={{
                backgroundColor: 'black',
                color: 'white',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
              }}>→</span>
            </div>
          </a>
        </div>

        <div style={{ position: 'relative', zIndex: 1, flex: 1, padding: '0 60px', display: 'flex', justifyContent: 'flex-end' }}>
          <p style={{ color: 'white', fontSize: '1.2rem', textShadow: '0 2px 8px rgba(0,0,0,0.4)', maxWidth: '300px', lineHeight: '1.6' }}>
            Free consultation • Home visit • Lifetime support
          </p>
        </div>
      </div>
    </>
  )
}

export default HomePage