import { GoogleGenAI } from '@google/genai';
import { config } from '../../config';

/** Returns a GoogleGenAI instance using the server key. Returns undefined if no key available. */
export function getGoogleAI(): GoogleGenAI | undefined {
  if (!config.GOOGLE_AI_API_KEY) return undefined;
  return new GoogleGenAI({ apiKey: config.GOOGLE_AI_API_KEY });
}
