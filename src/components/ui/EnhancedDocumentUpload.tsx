// src/components/EnhancedDocumentUpload.tsx

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Loader2, CheckCircle, AlertCircle, Zap, Eye, Download } from 'lucide-react';
import { aiProcessor, ProcessingStep, ProcessingResult } from '@/lib/aiProcessor';
import { documentProcessor, Document } from '@/lib/documentProcessor';
import { translations, Language } from '@/lib/translations';

interface EnhancedDocumentUploadProps {
  language: Language;
  onDocumentProcessed: (document: Document) => void;
}

export const EnhancedDocumentUpload: React.FC<EnhancedDocumentUploadProps> = ({ 
  language, 
  onDocumentProcessed 
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([]);
  const [processingResult, setProcessingResult] = useState<ProcessingResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setShowResult(false);
      setProcessingResult(null);
    }
  };

  const handleStartProcessing = async () => {
    if (!selectedFile) return;
    
    setIsProcessing(true);
    setShowResult(false);

    try {
      // Start AI processing
      const result = await aiProcessor.processDocument(
        selectedFile,
        (steps) => setProcessingSteps(steps)
      );

      setProcessingResult(result);
      
      // Create document with AI results
      const document: Document = {
        id: Math.random().toString(36).substr(2, 9),
        name: selectedFile.name,
        type: selectedFile.type,
        size: selectedFile.size,
        uploadDate: new Date(),
        status: 'completed',
        category: result.classification.category as Document['category'],
        extractedText: result.extraction.text,
        metadata: {
          expiryDate: result.extraction.metadata.expiryDate,
          isLongTerm: result.classification.isPermanent,
          confidential: ['legal', 'finance'].includes(result.classification.category)
        },
        storageLocation: result.storage.recommendation
      };

      // Add to document processor
      documentProcessor.addProcessedDocument(document);
      onDocumentProcessed(document);
      
      setShowResult(true);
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

  const getStepIcon = (status: ProcessingStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin text-blue-600" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-600';
    if (confidence >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStorageColor = (storage: string) => {
    switch (storage) {
      case 'archive': return 'bg-blue-100 text-blue-800';
      case 'waste': return 'bg-red-100 text-red-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            AI Document Processor
          </CardTitle>
          <p className="text-sm text-gray-600">Upload and process documents with AI</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium mb-2">Choose a document to upload</h3>
            <p className="text-sm text-gray-600 mb-4">
              Supports PDF, DOC, DOCX, JPG, PNG, TXT files
            </p>
            
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="mb-4"
            >
              <Upload className="h-4 w-4 mr-2" />
              Select File
            </Button>
            
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.xls,.xlsx"
            />
          </div>
          
          {selectedFile && (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5" />
                <div>
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-gray-600">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button
                onClick={handleStartProcessing}
                disabled={isProcessing}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Zap className="h-4 w-4 mr-2" />
                )}
                Start AI Processing
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Processing Pipeline */}
      {processingSteps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Loader2 className="h-5 w-5" />
              Processing Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {processingSteps.map((step) => (
              <div key={step.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStepIcon(step.status)}
                    <span className="font-medium">{step.name}</span>
                    {step.status === 'completed' && (
                      <Badge variant="secondary">completed</Badge>
                    )}
                  </div>
                  <span className="text-sm text-gray-600">{step.progress}%</span>
                </div>
                <Progress value={step.progress} className="h-2" />
                {step.details && (
                  <p className="text-sm text-gray-600 ml-7">✓ {step.details}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Processing Results */}
      {showResult && processingResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Processing Complete
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Document Info */}
            <div className="flex items-start justify-between p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 mt-1" />
                <div className="space-y-2">
                  <h3 className="font-medium">{selectedFile?.name}</h3>
                  <div className="flex items-center gap-2">
                    <Badge className={getStorageColor(processingResult.storage.recommendation)}>
                      {processingResult.storage.recommendation === 'archive' ? 'Archived' : 
                       processingResult.storage.recommendation === 'waste' ? 'Waste Storage' : 'Active'}
                    </Badge>
                    <Badge variant="outline">{processingResult.classification.category}</Badge>
                    <Badge variant="outline">{processingResult.classification.language}</Badge>
                    <span className={`text-sm font-medium ${getConfidenceColor(processingResult.classification.confidence)}`}>
                      {processingResult.classification.confidence}% confidence
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {processingResult.extraction.text.slice(0, 150)}...
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Processing Capabilities */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Zap className="h-4 w-4 text-blue-600" />
                  Image Enhancement
                </h4>
                <p className="text-sm text-gray-600">
                  {processingResult.enhancement.qualityImproved 
                    ? `Quality improved by ${processingResult.enhancement.improvementPercentage}%`
                    : 'No enhancement needed for digital document'
                  }
                </p>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <FileText className="h-4 w-4 text-green-600" />
                  OCR Processing
                </h4>
                <p className="text-sm text-gray-600">
                  Tesseract-powered text extraction from images and PDFs
                </p>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-purple-600" />
                  AI Classification
                </h4>
                <p className="text-sm text-gray-600">
                  BERT and IndicBERT models for intelligent document categorization
                </p>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Upload className="h-4 w-4 text-orange-600" />
                  Multilingual Support
                </h4>
                <p className="text-sm text-gray-600">
                  English and Malayalam language processing
                </p>
              </div>
            </div>

            {/* Storage Decision */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Storage Decision</h4>
              <p className="text-sm text-gray-600">{processingResult.storage.reason}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};