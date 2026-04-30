import React from 'react';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto py-12">
      <h1 className="text-4xl font-display font-bold mb-6 text-gradient">About SUNOKARTEL AI</h1>
      <div className="glass-panel p-8 rounded-3xl space-y-6 text-gray-300 leading-relaxed">
        <p>
          Welcome to SUNOKARTEL AI, the ultimate AI Image Studio. Our mission is to empower creators, designers, and visionaries to turn their imagination into stunning visuals using cutting-edge artificial intelligence.
        </p>
        <p>
          Founded by SUNOKARTEL, we believe that high-quality AI tools should be accessible, professional, and endlessly customizable. Whether you rely on our free trials, or bring your own API keys for unlimited power, we provide the canvas for your creativity.
        </p>
        <h2 className="text-2xl font-bold text-white mt-8 mb-4">Our Vision</h2>
        <p>
          We envision a future where the barrier between a thought and a masterpiece is zero. By integrating advanced models from Google Gemini and on-device machine learning seamlessly into a professional Glassmorphism interface, we make professional-grade editing available right in your browser.
        </p>
      </div>
    </div>
  );
};

export default About;
