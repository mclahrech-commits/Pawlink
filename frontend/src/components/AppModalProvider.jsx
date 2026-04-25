import React, { createContext, useContext, useState, useCallback, useRef } from 'react'
import { X, AlertCircle, CheckCircle, AlertTriangle, Info, HelpCircle } from 'lucide-react'
import '@fontsource/manrope'

const AppModalContext = createContext(null)

export const useAppModal = () => {
  const ctx = useContext(AppModalContext)
  if (!ctx) throw new Error('useAppModal must be used within AppModalProvider')
  return ctx
}

/* ─── Modal Styles ─────────────────────────────────────────────────────────── */
const styles = `
  .app-modal-overlay {
    position: fixed;
    inset: 0;
    background-color: rgba(0,0,0,0.45);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    box-sizing: border-box;
    animation: appModalFadeIn 0.18s ease;
  }

  @keyframes appModalFadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  @keyframes appModalSlideUp {
    from { opacity: 0; transform: translateY(16px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  .app-modal-card {
    background-color: white;
    border-radius: 24px;
    width: 100%;
    max-width: 400px;
    padding: 28px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.2);
    font-family: 'Manrope', sans-serif;
    box-sizing: border-box;
    animation: appModalSlideUp 0.22s ease;
  }

  .app-modal-icon-row {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }

  .app-modal-icon-circle {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .app-modal-icon-circle.success {
    background-color: rgba(58,90,64,0.1);
  }

  .app-modal-icon-circle.error {
    background-color: rgba(192,57,43,0.1);
  }

  .app-modal-icon-circle.warning {
    background-color: rgba(212,131,10,0.1);
  }

  .app-modal-icon-circle.info {
    background-color: rgba(58,90,64,0.1);
  }

  .app-modal-icon-circle.confirm {
    background-color: rgba(212,131,10,0.1);
  }

  .app-modal-icon-circle.prompt {
    background-color: rgba(58,90,64,0.1);
  }

  .app-modal-title {
    margin: 0 0 8px;
    font-size: 16px;
    font-weight: 800;
    color: #2d3a2e;
    text-align: center;
  }

  .app-modal-message {
    margin: 0 0 20px;
    font-size: 13px;
    color: #6a7a6c;
    text-align: center;
    line-height: 1.6;
  }

  .app-modal-input {
    width: 100%;
    padding: 12px 16px;
    border-radius: 14px;
    border: 1.5px solid #E0DDD6;
    font-size: 13px;
    font-family: 'Manrope', sans-serif;
    color: #2d3a2e;
    outline: none;
    box-sizing: border-box;
    margin-bottom: 20px;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .app-modal-input:focus {
    border-color: #3A5A40;
    box-shadow: 0 0 0 3px rgba(58,90,64,0.1);
  }

  .app-modal-textarea {
    width: 100%;
    padding: 12px 16px;
    border-radius: 14px;
    border: 1.5px solid #E0DDD6;
    font-size: 13px;
    font-family: 'Manrope', sans-serif;
    color: #2d3a2e;
    outline: none;
    box-sizing: border-box;
    margin-bottom: 20px;
    resize: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .app-modal-textarea:focus {
    border-color: #3A5A40;
    box-shadow: 0 0 0 3px rgba(58,90,64,0.1);
  }

  .app-modal-buttons {
    display: flex;
    gap: 10px;
  }

  .app-modal-btn {
    flex: 1;
    padding: 12px;
    border-radius: 100px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    font-family: 'Manrope', sans-serif;
    transition: all 0.15s;
    border: none;
  }

  .app-modal-btn.primary {
    background-color: #3A5A40;
    color: white;
  }

  .app-modal-btn.primary:hover {
    background-color: #2d4431;
  }

  .app-modal-btn.danger {
    background-color: #c0392b;
    color: white;
  }

  .app-modal-btn.danger:hover {
    background-color: #a93226;
  }

  .app-modal-btn.cancel {
    background-color: transparent;
    border: 1.5px solid #E0DDD6;
    color: #888;
  }

  .app-modal-btn.cancel:hover {
    border-color: #ccc;
    color: #666;
  }
`

/* ─── The Modal Component ──────────────────────────────────────────────────── */
const AppModal = ({ config, onClose }) => {
  const [inputValue, setInputValue] = useState(config?.defaultValue || '')
  const inputRef = useRef(null)

  if (!config) return null

  const { type, title, message, variant = 'info', placeholder } = config

  const iconMap = {
    success: <CheckCircle size={24} color="#3A5A40" />,
    error: <AlertCircle size={24} color="#c0392b" />,
    warning: <AlertTriangle size={24} color="#D4830A" />,
    info: <Info size={24} color="#3A5A40" />,
    confirm: <HelpCircle size={24} color="#D4830A" />,
    prompt: <Info size={24} color="#3A5A40" />,
  }

  const resolvedVariant = type === 'confirm' ? 'confirm' : type === 'prompt' ? 'prompt' : variant

  const handleConfirm = () => {
    if (type === 'prompt') {
      onClose(inputValue)
    } else {
      onClose(true)
    }
  }

  const handleCancel = () => {
    if (type === 'prompt') {
      onClose(null)
    } else {
      onClose(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleConfirm()
    if (e.key === 'Escape') handleCancel()
  }

  return (
    <>
      <style>{styles}</style>
      <div className="app-modal-overlay" onClick={type === 'alert' ? () => onClose(true) : undefined}>
        <div className="app-modal-card" onClick={e => e.stopPropagation()} onKeyDown={handleKeyDown}>
          <div className="app-modal-icon-row">
            <div className={`app-modal-icon-circle ${resolvedVariant}`}>
              {iconMap[resolvedVariant]}
            </div>
          </div>

          {title && <h3 className="app-modal-title">{title}</h3>}
          <p className="app-modal-message">{message}</p>

          {type === 'prompt' && (
            <input
              ref={inputRef}
              type="text"
              className="app-modal-input"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder={placeholder || 'Type here…'}
              autoFocus
            />
          )}

          <div className="app-modal-buttons">
            {type === 'alert' && (
              <button className="app-modal-btn primary" onClick={() => onClose(true)} autoFocus>
                OK
              </button>
            )}

            {type === 'confirm' && (
              <>
                <button className="app-modal-btn cancel" onClick={handleCancel}>
                  Cancel
                </button>
                <button className="app-modal-btn primary" onClick={handleConfirm} autoFocus>
                  Confirm
                </button>
              </>
            )}

            {type === 'prompt' && (
              <>
                <button className="app-modal-btn cancel" onClick={handleCancel}>
                  Cancel
                </button>
                <button className="app-modal-btn primary" onClick={handleConfirm}>
                  Submit
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

/* ─── Provider ─────────────────────────────────────────────────────────────── */
export const AppModalProvider = ({ children }) => {
  const [modalConfig, setModalConfig] = useState(null)
  const resolveRef = useRef(null)

  const showModal = useCallback((config) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve
      setModalConfig(config)
    })
  }, [])

  const handleClose = useCallback((result) => {
    if (resolveRef.current) {
      resolveRef.current(result)
      resolveRef.current = null
    }
    setModalConfig(null)
  }, [])

  // Convenience methods matching native APIs
  const showAlert = useCallback((message, options = {}) => {
    return showModal({
      type: 'alert',
      message,
      title: options.title || '',
      variant: options.variant || 'info',
    })
  }, [showModal])

  const showConfirm = useCallback((message, options = {}) => {
    return showModal({
      type: 'confirm',
      message,
      title: options.title || 'Confirm Action',
      variant: options.variant || 'confirm',
    })
  }, [showModal])

  const showPrompt = useCallback((message, options = {}) => {
    return showModal({
      type: 'prompt',
      message,
      title: options.title || '',
      defaultValue: options.defaultValue || '',
      placeholder: options.placeholder || '',
      variant: options.variant || 'prompt',
    })
  }, [showModal])

  const value = { showAlert, showConfirm, showPrompt }

  return (
    <AppModalContext.Provider value={value}>
      {children}
      {modalConfig && <AppModal config={modalConfig} onClose={handleClose} />}
    </AppModalContext.Provider>
  )
}

export default AppModalProvider
