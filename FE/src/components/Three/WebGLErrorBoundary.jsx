import { Component } from 'react';

/**
 * Error boundary that catches WebGL context creation failures,
 * shader/geometry runtime errors, and Three.js rendering exceptions
 * so the surrounding UI remains functional.
 */
export default class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env?.DEV) {
      console.warn('WebGL scene error caught by WebGLErrorBoundary:', error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    const { hasError, error } = this.state;
    const { fallback, children } = this.props;

    if (hasError) {
      if (typeof fallback === 'function') {
        return fallback(error, this.handleReset);
      }
      if (fallback) {
        return fallback;
      }

      return (
        <div
          role="region"
          aria-label="3D preview fallback"
          style={{
            width: '100%',
            height: '100%',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '14px',
            textAlign: 'center',
            borderRadius: '16px',
            border: '1px solid var(--line, #DCE1DB)',
            background: 'var(--surface, #ffffff)',
            color: 'var(--ink-soft, #4B5750)'
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: 'inline-grid',
              placeItems: 'center',
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'var(--teal-soft, #DCEAE4)',
              color: 'var(--teal, #2F6F5E)',
              fontWeight: 700,
              fontSize: '18px'
            }}
          >
            3D
          </span>
          <strong style={{ color: 'var(--ink, #16211D)', fontSize: '13.5px', lineHeight: 1.25 }}>
            Interactive 3D preview unavailable
          </strong>
          <span style={{ fontSize: '11.5px', maxWidth: '200px', lineHeight: 1.35 }}>
            WebGL is disabled or unsupported in this browser.
          </span>
        </div>
      );
    }

    return children;
  }
}
