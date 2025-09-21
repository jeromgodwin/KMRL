import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Mic, MicOff } from 'lucide-react';
import { documentProcessor, Document } from '@/lib/documentProcessor';
import { translations, Language } from '@/lib/translations';

interface SearchInterfaceProps {
  language: Language;
  onSearchResults: (results: Document[]) => void;
}

export const SearchInterface: React.FC<SearchInterfaceProps> = ({ language, onSearchResults }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [searchLanguage, setSearchLanguage] = useState<Language>(language);
  const t = translations[language];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      const results = documentProcessor.searchDocuments(searchQuery);
      onSearchResults(results);
    }
  };

  const toggleVoiceSearch = () => {
    if (!isListening) {
      // Simulate voice recognition
      setIsListening(true);
      setTimeout(() => {
        setSearchQuery(searchLanguage === 'en' ? 'contract agreement' : 'കരാർ കരാറ്');
        setIsListening(false);
      }, 2000);
    } else {
      setIsListening(false);
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>{t.multilingualSearch}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 items-center">
          <div className="flex-1">
            <Input
              placeholder={t.searchDocuments}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Select value={searchLanguage} onValueChange={(value: Language) => setSearchLanguage(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="ml">മലയാളം (Malayalam)</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            onClick={toggleVoiceSearch}
            className={isListening ? 'bg-red-100 border-red-300' : ''}
          >
            {isListening ? (
              <MicOff className="h-4 w-4 text-red-600" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </Button>
          <Button onClick={handleSearch}>
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>
        
        {isListening && (
          <div className="mt-2 text-sm text-red-600 animate-pulse">
            🎤 Listening... Speak in {searchLanguage === 'en' ? 'English' : 'Malayalam'}
          </div>
        )}
        
        <div className="mt-4 text-sm text-gray-600">
          {t.searchResults}
        </div>
      </CardContent>
    </Card>
  );
};