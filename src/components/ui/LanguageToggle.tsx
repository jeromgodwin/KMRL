import React from 'react';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

interface LanguageToggleProps {
  language: 'en' | 'ml';
  onToggle: (lang: 'en' | 'ml') => void;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({ language, onToggle }) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => onToggle(language === 'en' ? 'ml' : 'en')}
      className="flex items-center gap-2 text-white hover:bg-white/10"
    >
      <Globe className="h-4 w-4" />
      {language === 'en' ? 'മലയാളം' : 'English'}
    </Button>
  );
};