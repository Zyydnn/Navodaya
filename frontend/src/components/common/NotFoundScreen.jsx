import React from 'react';
import BackToHomeButton from './BackToHomeButton';

const NotFoundScreen = ({ message }) => (
  <div className="min-h-screen flex items-center justify-center pt-20">
    <div className="text-center">
      <p className="text-2xl font-bold text-[#1A237E] mb-4">{message}</p>
      <BackToHomeButton className="bg-[#FF6F00] hover:bg-[#FF6F00]/90" />
    </div>
  </div>
);

export default NotFoundScreen;
