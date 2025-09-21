import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { documentProcessor, Document } from '@/lib/documentProcessor';
import { translations, Language } from '@/lib/translations';

interface DocumentUploadProps {
  language: Language;
  onDocumentProcessed: (document: Document) => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ language, onDocumentProcessed }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleProcess = async () => {
    if (!selectedFile) return;
    
    setIsProcessing(true);
    try {
      const processedDoc = await documentProcessor.processDocument(selectedFile);
      onDocumentProcessed(processedDoc);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error processing document:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          {t.documentIngestion}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            {t.chooseDocument}
          </Button>
          <Button
            onClick={handleProcess}
            disabled={!selectedFile || isProcessing}
            className="bg-red-800 hover:bg-red-700 text-white"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            {t.processDocument}
          </Button>
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        />
        
        <div className="text-sm text-gray-600">
          {selectedFile ? selectedFile.name : t.noFileSelected}
        </div>
      </CardContent>
    </Card>
  );
};