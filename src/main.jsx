import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LanguageProvider } from './i18n/LanguageContext.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: 'sans-serif', background: '#f8fafc', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '24px', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', marginBottom: '16px' }}>
            ⚠️
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#1e293b', marginBottom: '8px' }}>ขออภัย ระบบเกิดข้อผิดพลาดชั่วคราว</h2>
          <p style={{ fontSize: '12px', color: '#64748b', maxWidth: '300px', lineHeight: 1.6, marginBottom: '20px' }}>
            {this.state.error?.message || 'กำลังปรับปรุงระบบ กรุณากดปุ่มด้านล่างเพื่อโหลดใหม่อีกครั้งค่ะ'}
          </p>
          <button 
            type="button"
            onClick={() => window.location.reload()} 
            style={{ background: '#0d9488', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '16px', fontWeight: 800, fontSize: '14px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(13, 148, 136, 0.25)' }}
          >
            🔄 โหลดหน้าเว็บใหม่
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </ErrorBoundary>
  </StrictMode>,
)
