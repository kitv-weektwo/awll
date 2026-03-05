'use server';
/**
 * @fileOverview A Genkit flow for generating personalized virtual try-on images and videos from a user's selfie.
 *
 * - generatePersonalizedVirtualTryOn - A function that handles the generation process.
 * - GeneratePersonalizedVirtualTryOnInput - The input type for the generatePersonalizedVirtualTryOn function.
 * - GeneratePersonalizedVirtualTryOnOutput - The return type for the generatePersonalizedVirtualTryOn function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import fetch from 'node-fetch';

// Helper to extract mime type from data URI
function getMimeTypeFromDataUri(dataUri: string): string {
  const match = dataUri.match(/^data:(.*?);base64,/);
  if (match && match[1]) {
    return match[1];
  }
  return 'application/octet-stream'; // Default or throw error if not found
}

const GeneratePersonalizedVirtualTryOnInputSchema = z.object({
  selfieDataUri: z
    .string()
    .describe(
      "A user's selfie, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  tryOnDescription: z
    .string()
    .describe(
      'A detailed description of the event-specific items or styles to apply to the virtual try-on.'
    ),
});
export type GeneratePersonalizedVirtualTryOnInput = z.infer<
  typeof GeneratePersonalizedVirtualTryOnInputSchema
>;

const GeneratePersonalizedVirtualTryOnOutputSchema = z.object({
  tryOnImageUrl: z
    .string()
    .describe('The generated virtual try-on image as a Base64 data URI.'),
  tryOnVideoUrl: z
    .string()
    .describe('The generated virtual try-on video as a Base64 data URI.'),
});
export type GeneratePersonalizedVirtualTryOnOutput = z.infer<
  typeof GeneratePersonalizedVirtualTryOnOutputSchema
>;

export async function generatePersonalizedVirtualTryOn(
  input: GeneratePersonalizedVirtualTryOnInput
): Promise<GeneratePersonalizedVirtualTryOnOutput> {
  return generatePersonalizedVirtualTryOnFlow(input);
}

const generatePersonalizedVirtualTryOnFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedVirtualTryOnFlow',
    inputSchema: GeneratePersonalizedVirtualTryOnInputSchema,
    outputSchema: GeneratePersonalizedVirtualTryOnOutputSchema,
  },
  async (input) => {
    const selfieMimeType = getMimeTypeFromDataUri(input.selfieDataUri);

    // Step 1: Generate the virtual try-on image
    const { output: imageOutput } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image',
      prompt: [
        {
          media: { url: input.selfieDataUri, contentType: selfieMimeType },
        },
        {
          text: `Create a virtual try-on image for the person in the selfie. Apply the following event-specific items or styles: ${input.tryOnDescription}. Ensure the output is a photo-realistic image of the person wearing these items.`,
        },
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    const tryOnImageUrl = imageOutput?.media?.url;
    if (!tryOnImageUrl) {
      throw new Error('Failed to generate try-on image.');
    }

    // Step 2: Generate the virtual try-on video
    let { operation: videoOperation } = await ai.generate({
      model: 'googleai/veo-2.0-generate-001',
      prompt: [
        {
          text: `Generate a short video of the person in this image virtually trying on the following items/styles: ${input.tryOnDescription}. The video should be dynamic and show subtle movement consistent with wearing the items. Focus on the person and their new attire.`,
        },
        {
          media: { url: input.selfieDataUri, contentType: selfieMimeType },
        },
      ],
      config: {
        durationSeconds: 5, // Request a 5-second video
        aspectRatio: '16:9',
        personGeneration: 'allow_adult', // Assuming the selfie contains an adult
      },
    });

    if (!videoOperation) {
      throw new Error('Expected the video model to return an operation');
    }

    // Poll until the video generation operation completes
    while (!videoOperation.done) {
      videoOperation = await ai.checkOperation(videoOperation);
      // Wait for a few seconds before checking again to avoid excessive polling
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    if (videoOperation.error) {
      throw new Error('Failed to generate video: ' + videoOperation.error.message);
    }

    const videoMediaPart = videoOperation.output?.message?.content.find(
      (p) => !!p.media
    );
    if (!videoMediaPart || !videoMediaPart.media?.url) {
      throw new Error('Failed to find the generated video media part or URL.');
    }

    // Fetch the video content from the temporary URL and convert to Base64 data URI
    // NOTE: The GEMINI_API_KEY might be required for direct access to the generated video URL.
    const videoDownloadResponse = await fetch(
      `${videoMediaPart.media.url}&key=${process.env.GEMINI_API_KEY}`
    );

    if (!videoDownloadResponse.ok || !videoDownloadResponse.body) {
      throw new Error(
        `Failed to fetch video content: ${videoDownloadResponse.statusText}`
      );
    }

    const videoBuffer = await videoDownloadResponse.arrayBuffer();
    const base64Video = Buffer.from(videoBuffer).toString('base64');
    const tryOnVideoUrl = `data:video/mp4;base64,${base64Video}`; // Assuming video/mp4 as content type

    return {
      tryOnImageUrl: tryOnImageUrl,
      tryOnVideoUrl: tryOnVideoUrl,
    };
  }
);
