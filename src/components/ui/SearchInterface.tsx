import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Mic, MicOff } from 'lucide-react';
import { documentProcessor, Document, DocumentCategory, DocumentStorage } from '@/hooks/documentProcessor';
import { translations, Language } from '@/hooks/translations';

interface SearchInterfaceProps {
  language: Language;
  onSearchResults: (results: Document[]) => void;
}

export const SearchInterface: React.FC<SearchInterfaceProps> = ({ language, onSearchResults }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [searchLanguage, setSearchLanguage] = useState<Language>(language);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [selectedStorage, setSelectedStorage] = useState<string | undefined>(undefined);
  const t = translations[language];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      const results = documentProcessor.searchDocuments(searchQuery, selectedCategory as DocumentCategory, selectedStorage as DocumentStorage);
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
        <CardTitle>{t.advancedSearchTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Input
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Select value={selectedCategory} onValueChange={(value: string) => setSelectedCategory(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t.filterByCategory} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.allCategories}</SelectItem>
              <SelectItem value="finance">Finance</SelectItem>
              <SelectItem value="engineering">Engineering</SelectItem>
              <SelectItem value="hr">HR</SelectItem>
              <SelectItem value="legal">Legal</SelectItem>
              <SelectItem value="operations">Operations</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="compliance">Compliance</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedStorage} onValueChange={(value: string) => setSelectedStorage(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t.filterByStorage} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.allStorages}</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="archive">Archive</SelectItem>
              <SelectItem value="waste">Waste</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-4 items-center">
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
            className={`mr-auto ${isListening ? 'bg-red-100 border-red-300' : ''}`}
          >
            {isListening ? (
              <MicOff className="h-4 w-4 text-red-600" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </Button>
          <Button onClick={handleSearch} className="bg-red-800 hover:bg-red-700 text-white">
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