import { GoogleGenAI } from '@google/genai';
import { config } from '../../config';

/** Returns a GoogleGenAI instance using the provided key, or server key as fallback. Returns undefined if no key available. */
export function getGoogleAI(userApiKey?: string): GoogleGenAI | undefined {
  const key = userApiKey || config.GOOGLE_AI_API_KEY;
  if (!key) return undefined;
  return new GoogleGenAI({ apiKey: key });
}
