import { useState, useRef, useEffect, useCallback } from 'react';
import type { PipelineStatus } from '@boggart/shared';
import { api } from '../api/client';

export function usePipeline() {
  const [status, setStatus] = useState<PipelineStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    intervalRef.current = window.setInterval(async () => {
      try {
        const updated = await api.pipeline.status();
        setStatus(updated);
        if (updated.stage === 'complete' || updated.stage === 'error') {
          stopPolling();
        }
      } catch {
        stopPolling();
      }
    }, 2000);
  }, [stopPolling]);

  const checkStatus = useCallback(async () => {
    try {
      const current = await api.pipeline.status();
      setStatus(current);
      if (current.stage === 'ingesting' || current.stage === 'linking' || current.stage === 'condensing' || current.stage === 'synthesizing') {
        startPolling();
      }
    } catch {
      setStatus({ stage: 'idle', workers: [] });
    }
  }, [startPolling]);

  const start = useCallback(() => {
    setLoading(true);
    api.pipeline.start()
      .then(() => {
        setLoading(false);
        startPolling();
      })
      .catch(() => setLoading(false));
  }, [startPolling]);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  return { status, start, loading, checkStatus };
}
