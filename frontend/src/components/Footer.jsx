import React from 'react'
import '@fontsource/inter'
import '@fontsource/sail'

const Footer = () => {
  return (
    <>
      <style>{`
        .footer-root {
          background-color: #3A5A40;
          padding: clamp(28px, 5vw, 40px) clamp(20px, 6vw, 60px);
          font-family: Inter, sans-serif;
          box-sizing: border-box;
        }

        /* ── Top section: logo left, links right ── */
        .footer-top {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: flex-start;
          gap: 32px;
          flex-wrap: wrap;
        }

        /* ── Brand block ── */
        .footer-brand {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-width: 250px;
          flex-shrink: 0;
        }

        .footer-brand-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .footer-tagline {
          color: #DAD7CD;
          font-size: clamp(20px, 3vw, 30px);
          font-style: italic;
          margin: 0;
          font-family: 'Sail', serif;
          line-height: 1.3;
        }

        /* ── Links grid ── */
        .footer-links {
          display: flex;
          flex-direction: row;
          gap: clamp(24px, 4vw, 60px);
          flex-wrap: wrap;
        }

        .footer-col p {
          color: white;
          font-weight: bold;
          margin: 0 0 12px 0;
          font-family: Inter, sans-serif;
          font-size: 14px;
        }

        .footer-col a {
          display: block;
          color: #DAD7CD;
          text-decoration: none;
          margin-bottom: 8px;
          font-size: 13px;
          font-family: Inter, sans-serif;
          transition: color 0.2s;
        }

        .footer-col a:last-child {
          margin-bottom: 0;
        }

        .footer-col a:hover {
          color: #A3B18A;
        }

        /* ── Divider ── */
        .footer-divider {
          border: none;
          border-top: 1px solid #588157;
          margin: 30px 0;
        }

        /* ── Bottom bar ── */
        .footer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        .footer-bottom p {
          color: #DAD7CD;
          font-size: 13px;
          margin: 0;
          font-family: Inter, sans-serif;
        }

        .footer-socials {
          display: flex;
          flex-direction: row;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .footer-socials a img {
          border: 1px solid white;
          border-radius: 15px;
          padding: 10px;
          display: block;
          transition: opacity 0.2s;
        }

        .footer-socials a:hover img {
          opacity: 0.75;
        }

        /* ── Tablet ── */
        @media (max-width: 768px) {
          .footer-top {
            flex-direction: column;
            gap: 28px;
          }

          .footer-brand {
            max-width: 100%;
          }

          .footer-links {
            width: 100%;
            gap: clamp(16px, 4vw, 32px);
          }

          .footer-bottom {
            flex-direction: column;
            text-align: center;
            gap: 14px;
          }

          .footer-bottom p:last-child {
            order: 2;
          }

          .footer-socials {
            order: 1;
          }
        }

        /* ── Mobile ── */
        @media (max-width: 480px) {
          .footer-links {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 24px 16px;
          }

          .footer-socials a img {
            padding: 8px;
          }
        }

        /* ── Small mobile ── */
        @media (max-width: 340px) {
          .footer-links {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="footer-root">

        {/* Top Section */}
        <div className="footer-top">

          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-brand-row">
              <img src='/logo.png' alt='logo' style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
              <span style={{ color: 'white', fontSize: '20px', fontWeight: 'bold', fontFamily: 'Inter, sans-serif' }}>Pawlink</span>
            </div>
            <p className="footer-tagline">Connecting hearts, one paw at a time</p>
          </div>

          {/* Links */}
          <div className="footer-links">
            <div className="footer-col">
              <p>Adopt</p>
              <a href='#'>Available Pets</a>
              <a href='#'>Adoption Process</a>
              <a href='#'>Success Stories</a>
            </div>
            <div className="footer-col">
              <p>Shop</p>
              <a href='#'>Food &amp; Treats</a>
              <a href='#'>Toys &amp; Accessories</a>
              <a href='#'>Health &amp; Wellness</a>
            </div>
            <div className="footer-col">
              <p>Resources</p>
              <a href='#'>Pet Care Guide</a>
              <a href='#'>Training Tips</a>
              <a href='#'>Health Articles</a>
            </div>
            <div className="footer-col">
              <p>Company</p>
              <a href='#'>About Us</a>
              <a href='#'>Contact</a>
              <a href='#'>Careers</a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <hr className="footer-divider" />

        {/* Bottom */}
        <div className="footer-bottom">
          <p>© 2025 Pawlink. All rights reserved.</p>

          <div className="footer-socials">
            <a href='https://www.instagram.com/pawlink769/' target='_blank' rel='noreferrer'>
              <img src='/instagram.png' alt='Instagram' />
            </a>
            <a href='https://www.facebook.com/profile.php?id=61588447770248' target='_blank' rel='noreferrer'>
              <img src='/facebook.png' alt='Facebook' />
            </a>
            <a href='https://x.com/OfficialPawLink' target='_blank' rel='noreferrer'>
              <img src='/x.png' alt='X' />
            </a>
            <a href='https://github.com/mchaibi-tech/SMNPA-SBA' target='_blank' rel='noreferrer'>
              <img src='/github.png' alt='GitHub' />
            </a>
          </div>

          <p>Powered by Paw Team</p>
        </div>
      </div>
    </>
  )
}

export default Footer