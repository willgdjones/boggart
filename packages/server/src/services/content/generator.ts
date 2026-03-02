import crypto from 'node:crypto';
import type { Profile, Strategy, GeneratedContent, VisualConcept, Copy } from '@boggart/shared';
import { createClient, generateJSON } from '../llm/client';
import {
  buildStrategyPrompt,
  buildVisualPrompt,
  buildCopyPrompt,
} from '../llm/prompts';
import { getGoogleAI } from '../google-ai/client';
import { generateImage } from '../google-ai/image';

/** The shape Claude returns — without the media status fields we add ourselves */
type VisualConceptSpec = Omit<VisualConcept, 'generatedImage'>;

export async function generateContent(
  profile: Profile,
  goal: string,
  userGeminiKey?: string,
): Promise<GeneratedContent> {
  const client = createClient();

  // Strategy first
  const strategyPrompt = buildStrategyPrompt(profile, goal);
  const strategy = await generateJSON<Strategy>(client, strategyPrompt);

  // Visual and copy in parallel
  const [visualSpec, copy] = await Promise.all([
    generateJSON<VisualConceptSpec>(client, buildVisualPrompt(profile, strategy, goal)),
    generateJSON<Copy>(client, buildCopyPrompt(profile, strategy, goal)),
  ]);

  // Initialise media fields
  const visual: VisualConcept = { ...visualSpec, generatedImage: { status: 'unavailable' } };

  // Generate image if Google AI is available
  const ai = getGoogleAI(userGeminiKey);
  if (ai) {
    visual.generatedImage = await generateImage(ai, visual.imagePrompt);
  }

  const content: GeneratedContent = {
    id: crypto.randomUUID(),
    goal,
    strategy,
    visual,
    copy,
    generatedAt: new Date().toISOString(),
  };

  return content;
}

export async function generateBrandAds(profile: Profile, userGeminiKey?: string): Promise<GeneratedContent[]> {
  const brands = [
    'Sell McDonald\'s Big Mac to this person',
    'Sell Coca-Cola to this person',
    'Sell Nike running shoes to this person',
  ];

  const results = await Promise.all(
    brands.map((goal) => generateContent(profile, goal, userGeminiKey)),
  );

  return results;
}
