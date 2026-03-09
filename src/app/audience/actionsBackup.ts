
"use server";

import type { GeneratePersonalizedVirtualTryOnOutput } from "@/ai/flows/generate-personalized-virtual-try-on";

export async function generateTryOnAction(selfieDataUri: string): Promise<{
  error?: string;
  data?: GeneratePersonalizedVirtualTryOnOutput;
}> {
  // Simulate AI generation taking time
  await new Promise(resolve => setTimeout(resolve, 5000));

  if (!selfieDataUri || !selfieDataUri.startsWith('data:image/')) {
    return { error: 'Invalid selfie image format.' };
  }
  
  // In a real scenario, the AI flow would return URLs or data URIs.
  // We're returning public URLs for this mock. The download button may not work perfectly due to CORS.
  return {
    data: {
      tryOnImageUrl: 'https://picsum.photos/seed/tryon/800/800',
      tryOnVideoUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4'
    }
  };
}
