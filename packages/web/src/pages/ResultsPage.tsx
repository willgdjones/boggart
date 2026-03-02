import { useEffect, useState } from 'react';
import type { GeneratedContent } from '@boggart/shared';
import { api } from '../api/client';
import { ContentCard } from '../components/ContentCard';
import { GoalInput } from '../components/GoalInput';

interface Props {
  onRegenerate: () => void;
}

export function ResultsPage({ onRegenerate }: Props) {
  const [content, setContent] = useState<GeneratedContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCustom, setLoadingCustom] = useState(false);

  useEffect(() => {
    api.generate.content()
      .then((res) => setContent(res.content))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function generateCustom(goal: string) {
    setLoadingCustom(true);
    try {
      const res = await api.generate.create(goal);
      setContent((prev) => [...prev, res.content]);
    } catch {
      // handle error
    } finally {
      setLoadingCustom(false);
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '4rem', textAlign: 'center' }}>
        <div className="media-placeholder-spinner" style={{ margin: '0 auto 1rem' }} />
        <p style={{ color: 'rgba(255,255,255,0.4)', fontWeight: 300 }}>Loading your content...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div className="section-title" style={{ margin: 0 }}>Your Generated Content</div>
        <button className="btn-primary" onClick={onRegenerate}>
          Regenerate
        </button>
      </div>

      {content.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontWeight: 300 }}>
            No content generated yet. Click Regenerate or create custom content below.
          </p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
        {content.map((c) => (
          <ContentCard key={c.id} content={c} />
        ))}
      </div>

      <section>
        <div className="section-title">Custom Content</div>
        <GoalInput onSubmit={generateCustom} loading={loadingCustom} />
      </section>
    </div>
  );
}
