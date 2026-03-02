import { useEffect, useRef } from 'react';
import { useGenerate } from '../hooks/useGenerate';

interface Props {
  onComplete: () => void;
}

export function GeneratePage({ onComplete }: Props) {
  const { brands, loadingBrands, generateBrands } = useGenerate();
  const fetched = useRef(false);

  useEffect(() => {
    if (!fetched.current) {
      fetched.current = true;
      generateBrands();
    }
  }, [generateBrands]);

  useEffect(() => {
    if (!loadingBrands && brands.length > 0) {
      const timer = setTimeout(onComplete, 500);
      return () => clearTimeout(timer);
    }
  }, [loadingBrands, brands, onComplete]);

  return (
    <div className="container" style={{ paddingTop: '4rem', textAlign: 'center' }}>
      <div className="loading-container">
        <img src="/boggart-logo.png" alt="" className="loading-ghost" />
        <div className="media-placeholder-spinner" style={{ margin: '0 auto 1rem' }} />
        <p style={{
          color: 'rgba(255,255,255,0.4)',
          fontWeight: 300,
          letterSpacing: '0.04em',
          fontStyle: 'italic',
        }}>
          Generating personalized content...
        </p>
      </div>
    </div>
  );
}
