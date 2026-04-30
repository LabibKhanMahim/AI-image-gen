import { GoogleGenAI } from '@google/genai';
import fs from 'fs';

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: 'Extract the object from the image and return it with a transparent PNG background.' },
          { inlineData: { data: 'iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9Qz0AEYBxVSF+FAAhKDveksOjmAAAAAElFTkSuQmCC', mimeType: 'image/png' } }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
         console.log("Success! MimeType:", part.inlineData.mimeType);
         fs.writeFileSync('test.png', Buffer.from(part.inlineData.data, 'base64'));
      }
    }
  } catch (err) {
    console.error(err);
  }
}
test();
