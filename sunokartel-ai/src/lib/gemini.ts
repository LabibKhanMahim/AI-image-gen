import { GoogleGenAI } from '@google/genai';

// Initialize with user key, fallback to app default key
export const getGeminiClient = (userApiKey?: string) => {
  const apiKey = userApiKey || process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('API key is required to generate images.');
  }
  return new GoogleGenAI({ apiKey });
};

export const editImageWithGemini = async (imageB64: string, mimeType: string, prompt: string, userApiKey?: string) => {
  const ai = getGeminiClient(userApiKey);
  
  const model = 'gemini-2.5-flash-image';
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              data: imageB64.replace(/^data:image\/\w+;base64,/, ''),
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      }
    });

    let imageUrl = '';
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64 = part.inlineData.data;
        imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${base64}`;
        break;
      }
    }
    
    return imageUrl;
  } catch (error) {
    console.error('Error editing image:', error);
    throw error;
  }
};

export const analyzeImageForObjects = async (imageB64: string, mimeType: string, userApiKey?: string) => {
  const ai = getGeminiClient(userApiKey);
  
  const prompt = `Analyze this image and identify up to 4 main distinct mobile objects or subjects (e.g., people, animals, vehicles, prominent items). 
For each, provide a short label and its strict bounding box [ymin, xmin, ymax, xmax] using normalized coordinates from 0 to 1000.
Output exactly as JSON in this format: { "objects": [ {"label": "Dog", "box": [500, 200, 800, 600]} ] }.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { 
        parts: [
          { text: prompt },
          { inlineData: { mimeType, data: imageB64.replace(/^data:image\/\w+;base64,/, '') } }
        ] 
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (err: any) {
    console.error("Error analyzing image:", err);
    throw err;
  }
};

export const generateImageWithGemini = async (prompt: string, userApiKey?: string) => {
  const ai = getGeminiClient(userApiKey);
  const model = 'gemini-2.5-flash-image';
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: [{ text: prompt }] }
    });

    let imageUrl = '';
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64 = part.inlineData.data;
        imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${base64}`;
        break;
      }
    }
    
    return imageUrl;
  } catch (error) {
    console.error('Error generating image:', error);
    throw error;
  }
};
