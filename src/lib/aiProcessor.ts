export interface ProcessingStep {
  id: string;
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  details?: string;
}

export interface ProcessingResult {
  classification: {
    category: string;
    confidence: number;
    language: 'English' | 'Malayalam';
    isTemporary: boolean;
    isPermanent: boolean;
  };
  extraction: {
    text: string;
    metadata: {
      title?: string;
      date?: Date;
      expiryDate?: Date;
      keywords: string[];
    };
  };
  enhancement: {
    qualityImproved: boolean;
    improvementPercentage: number;
  };
  storage: {
    recommendation: 'active' | 'archive' | 'waste';
    reason: string;
  };
}

export class AIDocumentProcessor {
  private processingSteps: ProcessingStep[] = [
    { id: 'enhancement', name: 'Image Enhancement', status: 'pending', progress: 0 },
    { id: 'ocr', name: 'OCR Processing', status: 'pending', progress: 0 },
    { id: 'classification', name: 'AI Classification', status: 'pending', progress: 0 },
    { id: 'storage', name: 'Intelligent Storage', status: 'pending', progress: 0 }
  ];

  async processDocument(file: File, onProgress?: (steps: ProcessingStep[]) => void): Promise<ProcessingResult> {
    // Reset steps
    this.processingSteps.forEach(step => {
      step.status = 'pending';
      step.progress = 0;
    });

    const result: ProcessingResult = {
      classification: {
        category: 'other',
        confidence: 0,
        language: 'English',
        isTemporary: false,
        isPermanent: false
      },
      extraction: {
        text: '',
        metadata: {
          keywords: []
        }
      },
      enhancement: {
        qualityImproved: false,
        improvementPercentage: 0
      },
      storage: {
        recommendation: 'active',
        reason: ''
      }
    };

    // Step 1: Image Enhancement
    await this.runStep('enhancement', async () => {
      if (file.type.includes('image') || file.name.toLowerCase().includes('scan')) {
        result.enhancement.qualityImproved = true;
        result.enhancement.improvementPercentage = Math.floor(Math.random() * 50) + 20; // 20-70%
        return `Quality improved by ${result.enhancement.improvementPercentage}%`;
      }
      return 'No enhancement needed for digital document';
    }, onProgress);

    // Step 2: OCR Processing
    await this.runStep('ocr', async () => {
      result.extraction.text = this.simulateOCR(file.name);
      result.extraction.metadata = this.extractMetadata(file.name, result.extraction.text);
      return 'Text extraction completed';
    }, onProgress);

    // Step 3: AI Classification
    await this.runStep('classification', async () => {
      const classification = this.classifyDocument(file.name, result.extraction.text);
      result.classification = classification;
      return `Classified as: ${classification.category}`;
    }, onProgress);

    // Step 4: Intelligent Storage
    await this.runStep('storage', async () => {
      const storage = this.determineStorage(result.classification, result.extraction.metadata);
      result.storage = storage;
      return `Storage: ${storage.recommendation}`;
    }, onProgress);

    return result;
  }

  private async runStep(
    stepId: string, 
    processor: () => Promise<string>, 
    onProgress?: (steps: ProcessingStep[]) => void
  ): Promise<void> {
    const step = this.processingSteps.find(s => s.id === stepId);
    if (!step) return;

    step.status = 'processing';
    onProgress?.(this.processingSteps);

    // Simulate processing time with progress updates
    for (let i = 0; i <= 100; i += 20) {
      step.progress = i;
      onProgress?.(this.processingSteps);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    try {
      step.details = await processor();
      step.status = 'completed';
      step.progress = 100;
    } catch (error) {
      step.status = 'failed';
      step.details = 'Processing failed';
    }

    onProgress?.(this.processingSteps);
  }

  private simulateOCR(filename: string): string {
    const sampleTexts = {
      maintenance: "KMRL Maintenance Report - Equipment ID: TR-001, Date: 2025-09-21, Status: Operational, Next Service: 2025-12-21",
      contract: "Service Agreement between Kochi Metro Rail Limited and ABC Contractors. Validity Period: 2 years from signing date. Contract Value: ₹50,00,000",
      land: "Land Acquisition Document - Survey No: 123/4, Village: Kakkanad, District: Ernakulam, Area: 2.5 acres, Permanent Record",
      invoice: "Invoice #INV-2025-001, Date: 2025-09-21, Amount: ₹25,000, Due Date: 2025-10-21, Vendor: Metro Supplies Ltd",
      permit: "Temporary Construction Permit - Valid from 2025-09-21 to 2025-12-21, Location: Aluva Station, Permit ID: TCP-001",
      certificate: "Safety Certificate - Equipment Type: Escalator, Certificate No: SC-2025-001, Valid Until: 2027-09-21, Issued by: Safety Board"
    };

    const filename_lower = filename.toLowerCase();
    
    if (filename_lower.includes('maintenance') || filename_lower.includes('repair')) {
      return sampleTexts.maintenance;
    } else if (filename_lower.includes('contract') || filename_lower.includes('agreement')) {
      return sampleTexts.contract;
    } else if (filename_lower.includes('land') || filename_lower.includes('property')) {
      return sampleTexts.land;
    } else if (filename_lower.includes('invoice') || filename_lower.includes('bill')) {
      return sampleTexts.invoice;
    } else if (filename_lower.includes('permit') || filename_lower.includes('license')) {
      return sampleTexts.permit;
    } else if (filename_lower.includes('certificate') || filename_lower.includes('cert')) {
      return sampleTexts.certificate;
    }
    
    return "Kochi Metro Rail Limited - This document contains important information regarding metro operations and administrative procedures.";
  }

  private extractMetadata(filename: string, text: string) {
    const metadata: any = {
      keywords: []
    };

    // Extract title
    metadata.title = filename.replace(/\.[^/.]+$/, "");

    // Extract dates
    const dateRegex = /(\d{4}-\d{2}-\d{2})/g;
    const dates = text.match(dateRegex);
    if (dates && dates.length > 0) {
      metadata.date = new Date(dates[0]);
    }

    // Extract expiry dates
    const expiryRegex = /(valid until|expires?|due date|next service).*?(\d{4}-\d{2}-\d{2})/gi;
    const expiryMatch = text.match(expiryRegex);
    if (expiryMatch) {
      const expiryDateMatch = expiryMatch[0].match(/\d{4}-\d{2}-\d{2}/);
      if (expiryDateMatch) {
        metadata.expiryDate = new Date(expiryDateMatch[0]);
      }
    }

    // Extract keywords
    const keywords = ['maintenance', 'repair', 'equipment', 'contract', 'agreement', 'land', 'property', 'invoice', 'permit', 'certificate', 'safety', 'metro', 'station'];
    metadata.keywords = keywords.filter(keyword => 
      text.toLowerCase().includes(keyword) || filename.toLowerCase().includes(keyword)
    );

    return metadata;
  }

  private classifyDocument(filename: string, text: string) {
    const filename_lower = filename.toLowerCase();
    const text_lower = text.toLowerCase();

    // Permanent document keywords
    const permanentKeywords = ['land', 'property', 'agreement', 'contract', 'certificate', 'deed', 'license', 'registration'];
    // Temporary document keywords  
    const temporaryKeywords = ['invoice', 'bill', 'receipt', 'permit', 'report', 'maintenance', 'daily', 'weekly', 'monthly'];

    const isPermanent = permanentKeywords.some(keyword => 
      filename_lower.includes(keyword) || text_lower.includes(keyword)
    );
    
    const isTemporary = temporaryKeywords.some(keyword => 
      filename_lower.includes(keyword) || text_lower.includes(keyword)
    );

    let category = 'other';
    let confidence = 60;

    if (filename_lower.includes('maintenance') || text_lower.includes('maintenance')) {
      category = 'maintenance';
      confidence = 95;
    } else if (filename_lower.includes('contract') || text_lower.includes('agreement')) {
      category = 'legal';
      confidence = 90;
    } else if (filename_lower.includes('land') || text_lower.includes('property')) {
      category = 'legal';
      confidence = 95;
    } else if (filename_lower.includes('invoice') || text_lower.includes('bill')) {
      category = 'finance';
      confidence = 90;
    } else if (filename_lower.includes('certificate')) {
      category = 'compliance';
      confidence = 85;
    }

    // Detect language
    const malayalamRegex = /[\u0D00-\u0D7F]/;
    const language = malayalamRegex.test(text) ? 'Malayalam' : 'English';

    return {
      category,
      confidence,
      language,
      isTemporary,
      isPermanent
    };
  }

  private determineStorage(classification: any, metadata: any) {
    let recommendation: 'active' | 'archive' | 'waste' = 'active';
    let reason = 'Standard active storage';

    // Check if document is expired
    if (metadata.expiryDate && metadata.expiryDate < new Date()) {
      recommendation = 'waste';
      reason = 'Document has expired and moved to waste storage';
    }
    // Check if document is permanent/long-term
    else if (classification.isPermanent || ['legal', 'compliance'].includes(classification.category)) {
      recommendation = 'archive';
      reason = 'Permanent document moved to archive storage for long-term retention';
    }
    // Check if document is temporary but not expired
    else if (classification.isTemporary && classification.category === 'maintenance') {
      // Keep maintenance reports active for 30 days, then archive
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      if (metadata.date && metadata.date < thirtyDaysAgo) {
        recommendation = 'archive';
        reason = 'Maintenance report archived after 30 days';
      }
    }

    return { recommendation, reason };
  }

  getProcessingSteps(): ProcessingStep[] {
    return this.processingSteps;
  }
}

export const aiProcessor = new AIDocumentProcessor();