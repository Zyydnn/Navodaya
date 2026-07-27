import React from 'react';

const SectionHeading = ({ eyebrow, title, description, dividerClassName = 'mt-6' }) => (
  <div className="text-center mb-16">
    <span className="text-[#FF6F00] font-semibold text-sm uppercase tracking-wider">{eyebrow}</span>
    <h2 className="text-4xl md:text-5xl font-bold text-[#1A237E] mt-4 mb-6">
      {title}
    </h2>
    {description && (
      <p className="text-gray-600 text-lg max-w-3xl mx-auto">
        {description}
      </p>
    )}
    <div className={`w-20 h-1 bg-[#FF6F00] mx-auto ${dividerClassName}`}></div>
  </div>
);

export default SectionHeading;
