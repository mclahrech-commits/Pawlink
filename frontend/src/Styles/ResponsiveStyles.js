// responsiveStyles.js - Import this in every page component

export const responsiveGlobalStyles = `
  /* ============================================
     GLOBAL RESPONSIVE UTILITIES
     Import this in all page components
     ============================================ */
  
  /* Container */
  .container {
    max-width: 1120px;
    margin: 0 auto;
    width: 100%;
    padding: 0 clamp(16px, 4vw, 48px);
    box-sizing: border-box;
  }
  
  /* Fluid Spacing Utilities */
  .p-fluid { padding: clamp(16px, 4vw, 48px); }
  .p-fluid-sm { padding: clamp(12px, 3vw, 24px); }
  .gap-fluid { gap: clamp(16px, 3vw, 24px); }
  
  /* Grid Patterns */
  .grid-2col {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(clamp(280px, 40vw, 400px), 1fr));
    gap: clamp(16px, 3vw, 24px);
  }
  
  .grid-sidebar {
    display: grid;
    grid-template-columns: 260px 1fr;
    gap: clamp(16px, 3vw, 24px);
    align-items: start;
  }
  
  .grid-checkout {
    display: grid;
    grid-template-columns: 1fr 400px;
    gap: clamp(20px, 3vw, 28px);
    align-items: start;
  }
  
  .grid-edit {
    display: grid;
    grid-template-columns: 200px 1fr;
    gap: clamp(16px, 3vw, 20px);
  }
  
  .grid-booking {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: clamp(24px, 5vw, 48px);
    align-items: start;
  }
  
  /* Card Grid (Pets/Vets) */
  .grid-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(clamp(200px, 30vw, 260px), 1fr));
    gap: clamp(12px, 2vw, 20px);
  }
  
  /* ============================================
     BREAKPOINT: TABLET (max-width: 968px)
     ============================================ */
  @media (max-width: 968px) {
    .grid-sidebar,
    .grid-checkout,
    .grid-edit,
    .grid-booking {
      grid-template-columns: 1fr !important;
    }
    
    .sidebar,
    .order-summary {
      position: relative !important;
      order: -1;
      max-height: none !important;
    }
    
    .sticky-sidebar {
      position: relative !important;
      top: 0 !important;
    }
    
    .profile-header {
      flex-direction: column !important;
      text-align: center !important;
    }
    
    .profile-avatar {
      margin: 0 auto !important;
    }
    
    .admin-toolbar {
      flex-direction: column !important;
      align-items: stretch !important;
    }
    
    .hide-tablet {
      display: none !important;
    }
  }
  
  /* ============================================
     BREAKPOINT: MOBILE (max-width: 640px)
     ============================================ */
  @media (max-width: 640px) {
    .grid-2col,
    .grid-cards {
      grid-template-columns: 1fr !important;
    }
    
    .grid-cards {
      grid-template-columns: repeat(2, 1fr) !important;
    }
    
    .form-row,
    .delivery-options,
    .payment-options {
      grid-template-columns: 1fr !important;
    }
    
    .profile-stats {
      flex-direction: column !important;
      gap: 8px !important;
    }
    
    .modal-content {
      width: 95% !important;
      margin: 10px !important;
      padding: 20px !important;
    }
    
    .search-bar {
      max-width: 100% !important;
    }
    
    .hide-mobile {
      display: none !important;
    }
    
    .full-width-mobile {
      width: 100% !important;
    }
  }
  
  /* ============================================
     BREAKPOINT: SMALL MOBILE (max-width: 480px)
     ============================================ */
  @media (max-width: 480px) {
    .grid-cards {
      grid-template-columns: 1fr !important;
    }
    
    .card-style {
      padding: 16px !important;
    }
    
    .btn-full {
      width: 100% !important;
      justify-content: center !important;
    }
    
    .calendar-day {
      font-size: 12px !important;
      padding: 8px !important;
    }
    
    .urgency-buttons {
      flex-direction: column !important;
    }
    
    .filter-tags {
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
    }
  }
  
  /* ============================================
     TOUCH & ACCESSIBILITY
     ============================================ */
  @media (hover: none) and (pointer: coarse) {
    .hover-lift:hover {
      transform: none !important;
    }
    
    .btn-touch {
      min-height: 44px;
      min-width: 44px;
    }
  }
  
  /* Reduced Motion */
  @media (prefers-reduced-motion: reduce) {
    * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

// Common container style object
export const containerStyle = {
  maxWidth: '1120px',
  margin: '0 auto',
  width: '100%',
  padding: 'clamp(16px, 4vw, 48px)',
  boxSizing: 'border-box'
};

// Common grid styles
export const grids = {
  sidebar: {
    display: 'grid',
    gridTemplateColumns: '260px 1fr',
    gap: 'clamp(16px, 3vw, 24px)',
    alignItems: 'start'
  },
  checkout: {
    display: 'grid',
    gridTemplateColumns: '1fr 400px',
    gap: 'clamp(20px, 3vw, 28px)',
    alignItems: 'start'
  },
  edit: {
    display: 'grid',
    gridTemplateColumns: '200px 1fr',
    gap: 'clamp(16px, 3vw, 20px)'
  },
  booking: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 'clamp(24px, 5vw, 48px)',
    alignItems: 'start'
  },
  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(200px, 30vw, 260px), 1fr))',
    gap: 'clamp(12px, 2vw, 20px)'
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(clamp(280px, 40vw, 400px), 1fr))',
    gap: 'clamp(16px, 3vw, 24px)'
  }
};

// Common card style
export const cardStyle = {
  backgroundColor: 'rgba(255,255,255,0.75)',
  backdropFilter: 'blur(10px)',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: '0 2px 20px rgba(58,90,64,0.08)',
  padding: 'clamp(16px, 3vw, 32px)'
};