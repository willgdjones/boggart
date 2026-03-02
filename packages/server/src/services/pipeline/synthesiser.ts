import type { EntityGraph, Profile } from '@boggart/shared';
import { createClient, generateJSON } from '../llm/client';
import { buildSynthesisPrompt } from '../llm/prompts';

export async function synthesise(userId: string, graph: EntityGraph, condensedText?: string): Promise<Profile> {
  const client = createClient();
  const prompt = buildSynthesisPrompt(graph, userId, condensedText);
  const profile = await generateJSON<Profile>(client, prompt);
  profile.userId = userId;
  profile.generatedAt = new Date().toISOString();
  return profile;
}
