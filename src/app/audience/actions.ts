"use server";

export async function getUploadUrlAction(fileName: string, email: string): Promise<{
  error?: string;
  url?: string;
}> {
  try {
    // Replace with the ACTUAL URL of your "get-upload-url" Cloud Function
    const SIGNER_URL = 'https://vtos-get-upload-url-253410637212.asia-southeast1.run.app';

    const response = await fetch(SIGNER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName, email }),
    });

    if (!response.ok) throw new Error("Failed to get signed URL");
    
    const { url } = await response.json();
    return { url };
  } catch (err: any) {
    console.error("DEBUG ERROR:", err.message); // This will show in your terminal
    return { error: `Handshake failed: ${err.message}` }; 
  }
}