import React, { StrictMode, Component } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { LanguageProvider } from './i18n/LanguageContext.jsx';

class WpErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '24px', textAlign: 'center', fontFamily: 'sans-serif', background: '#f8fafc', borderRadius: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1e293b', margin: '0 0 8px' }}>
            ขออภัย ระบบเกิดข้อผิดพลาดชั่วคราว
          </h3>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '14px' }}>
            {this.state.error?.message || 'กรุณาลองโหลดหน้าใหม่อีกครั้ง'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ background: '#0d9488', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}
          >
            โหลดหน้าใหม่
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function mountIrisClinicApp() {
  const nodes = document.querySelectorAll('.iris-clinic-app-native-mount');
  nodes.forEach((el) => {
    if (el.dataset.mounted === '1') return;
    el.dataset.mounted = '1';

    // ตั้งค่า ?page=... ใน URL ชั่วคราวหาก Shortcode ระบุหน้าเริ่มต้นไว้
    const pageParam = el.dataset.page;
    if (pageParam && !window.location.search.includes('page=')) {
      const url = new URL(window.location.href);
      url.searchParams.set('page', pageParam);
      window.history.replaceState({}, '', url.toString());
    }

    const root = createRoot(el);
    root.render(
      <StrictMode>
        <WpErrorBoundary>
          <LanguageProvider>
            <App />
          </LanguageProvider>
        </WpErrorBoundary>
      </StrictMode>
    );
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountIrisClinicApp);
} else {
  mountIrisClinicApp();
}

