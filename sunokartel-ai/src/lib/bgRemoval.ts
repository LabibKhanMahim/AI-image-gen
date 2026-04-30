import { removeBackground } from "@imgly/background-removal";

export const extractObjectLocally = async (imageB64: string): Promise<string> => {
  try {
    // removeBackground expects a URL, Blob, Image, or File.
    // We can fetch the base64 URL to get a Blob.
    const res = await fetch(imageB64);
    const blob = await res.blob();
    
    // We configure it to use a public CDN for the models to avoid packaging them locally if preferred,
    // but the default config automatically uses unstpkg so it's super easy.
    const transparentBlob = await removeBackground(blob, {
       progress: (key, current, total) => {
         console.log(`Downloading model... ${key} ${current}/${total}`);
       }
    });
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(transparentBlob);
    });
  } catch (err) {
    console.error("Local background removal error:", err);
    throw err;
  }
};
