export interface CropAdviceResponse {
  status: 'VERIFIED_MATCH' | 'UNVERIFIED_OR_NOT_FOUND';
  message?: string;
  aiExplanation?: {
    contextualAdvice?: string;
    disclaimer?: string;
  };
  verifiedKnowledge?: {
    disease_name?: string;
    prevention?: string;
    source?: string;
  };
}

/** Calls the local AgriVision backend. The Gemini key remains server-side. */
export async function askCropAdvisor(question: string): Promise<string> {
  const response = await fetch('/api/ai/diagnose-consult', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symptoms: question }),
  });

  const data = (await response.json()) as CropAdviceResponse & { message?: string };
  if (!response.ok) {
    throw new Error(data.message || 'The AI advisor is temporarily unavailable.');
  }

  if (data.status === 'UNVERIFIED_OR_NOT_FOUND') {
    return `${data.message || 'I could not find a verified match for that question.'} Please describe the crop and visible symptoms, such as leaf spots, yellowing, or wilting.`;
  }

  const advice = data.aiExplanation?.contextualAdvice;
  if (advice) return advice;

  const disease = data.verifiedKnowledge?.disease_name || 'the possible crop issue';
  const prevention = data.verifiedKnowledge?.prevention;
  return prevention
    ? `Verified information for ${disease}: ${prevention}`
    : `Verified information for ${disease} is available, but an explanation could not be generated.`;
}
