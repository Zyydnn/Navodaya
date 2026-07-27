import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';

const BackToHomeButton = ({ variant, className }) => {
  const navigate = useNavigate();

  return (
    <Button onClick={() => navigate('/')} variant={variant} className={className}>
      <ArrowLeft size={20} className="mr-2" /> Back to Home
    </Button>
  );
};

export default BackToHomeButton;
