import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const History = () => {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">History & Saved</h1>
          <p className="text-gray-400">All your generated and edited images in one place.</p>
        </div>
      </div>

      <div className="glass-panel p-16 rounded-3xl text-center text-gray-500 flex flex-col items-center">
         <ImageIcon className="w-16 h-16 mb-4 opacity-50" />
         <p className="text-lg">No images found in your history.</p>
         <p className="text-sm text-gray-400 mt-2 max-w-sm">
           Generated images will automatically be saved to your local history.
         </p>
         <Link to="/generate" className="mt-6 neon-button !py-2 text-sm">Create Something New</Link>
      </div>
    </div>
  );
};

export default History;
