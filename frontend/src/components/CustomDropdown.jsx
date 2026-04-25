import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import './CustomDropdown.css';

const CustomDropdown = ({ value, onChange, options, placeholder = 'Select…', error, hasSearch = false, icon: IconComponent }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { 
      if (ref.current && !ref.current.contains(e.target)) { 
        setOpen(false); 
        setSearch('');
      } 
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = hasSearch 
    ? options.filter(opt => {
        const label = typeof opt === 'string' ? opt : opt.label;
        return label.toLowerCase().includes(search.toLowerCase());
      })
    : options;

  const displayValue = () => {
    if (!value) return placeholder;
    const selectedOption = options.find(opt => {
      const optVal = typeof opt === 'string' ? opt : opt.value;
      return optVal === value;
    });
    if (!selectedOption) return value;
    return typeof selectedOption === 'string' ? selectedOption : selectedOption.label;
  };

  const handleSelect = (optVal) => {
    onChange(optVal);
    setOpen(false);
    setSearch('');
  };

  return (
    <div ref={ref} className="custom-dropdown">
      <button 
        type='button' 
        onClick={() => { 
          setOpen(o => !o); 
          if (hasSearch && !open) {
            setTimeout(() => inputRef.current?.focus(), 50);
          }
        }}
        className={`custom-dropdown-btn ${error ? 'error' : ''} ${open ? 'open' : ''}`}
      >
        {IconComponent && <span className="custom-dropdown-icon">{IconComponent}</span>}
        <span className={`custom-dropdown-text ${!value ? 'placeholder' : ''}`}>{displayValue()}</span>
        <ChevronDown size={13} color='#aaa' className={open ? 'rotate' : ''} />
      </button>
      {open && (
        <div className="custom-dropdown-menu">
          {hasSearch && (
            <div className="custom-dropdown-search">
              <input 
                ref={inputRef} 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
                placeholder='Search…'
              />
            </div>
          )}
          <div className="custom-dropdown-list">
            {filtered.length === 0 ? (
               <div className="custom-dropdown-empty">No results</div>
            ) : (
              filtered.map((opt, index) => {
                const optVal = typeof opt === 'string' ? opt : opt.value;
                const optLabel = typeof opt === 'string' ? opt : opt.label;
                const isSelected = optVal === value;
                return (
                  <button 
                    key={index} 
                    type='button' 
                    onMouseDown={(e) => { e.preventDefault(); handleSelect(optVal); }}
                    className={`custom-dropdown-option ${isSelected ? 'selected' : ''}`}
                  >
                    {optLabel} {isSelected && <span>✓</span>}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
