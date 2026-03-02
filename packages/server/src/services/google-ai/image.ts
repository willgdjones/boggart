import type { GoogleGenAI } from '@google/genai';
import type { MediaStatus } from '@boggart/shared';
import { isR2Configured, uploadToR2 } from '../r2/upload';

/** Generate an image from a text prompt via Nano Banana 2 (Gemini 3.1 Flash Image) */
export async function generateImage(
  ai: GoogleGenAI,
  prompt: string,
): Promise<MediaStatus> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-image-preview',
      contents: prompt,
      config: {
        responseModalities: ['IMAGE'],
        imageConfig: { aspectRatio: '16:9' },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const data = part?.inlineData?.data;
    const mimeType = part?.inlineData?.mimeType ?? 'image/png';

    if (!data) {
      return { status: 'failed', error: 'No image data in response' };
    }

    // Upload to R2 if configured, otherwise use data URI
    if (isR2Configured()) {
      const ext = mimeType === 'image/jpeg' ? 'jpg' : 'png';
      const url = await uploadToR2(Buffer.from(data, 'base64'), mimeType, ext);
      return { status: 'completed', url };
    }

    return { status: 'completed', url: `data:${mimeType};base64,${data}` };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Image generation failed';
    console.error('[google-ai/image] generation failed:', message);
    return { status: 'failed', error: message };
  }
}
