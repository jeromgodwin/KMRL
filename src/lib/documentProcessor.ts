export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: Date;
  status: 'processing' | 'completed' | 'archived' | 'waste';
  category: 'finance' | 'engineering' | 'hr' | 'legal' | 'operations' | 'other' | 'maintenance' | 'compliance';
  extractedText?: string;
  metadata?: {
    expiryDate?: Date;
    isLongTerm?: boolean;
    confidential?: boolean;
  };
  storageLocation: 'active' | 'archive' | 'waste';
}

export interface StorageStats {
  active: number;
  archive: number;
  waste: number;
  total: number;
}

interface SavedDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: string;
  status: 'processing' | 'completed' | 'archived' | 'waste';
  category: 'finance' | 'engineering' | 'hr' | 'legal' | 'operations' | 'other' | 'maintenance' | 'compliance';
  extractedText?: string;
  metadata?: {
    expiryDate?: string;
    isLongTerm?: boolean;
    confidential?: boolean;
  };
  storageLocation: 'active' | 'archive' | 'waste';
}

export class DocumentProcessor {
  private documents: Document[] = [];

  constructor() {
    // Load from localStorage if available
    const saved = localStorage.getItem('kmrl_documents');
    if (saved) {
      const savedDocs: SavedDocument[] = JSON.parse(saved);
      this.documents = savedDocs.map((doc) => ({
        ...doc,
        uploadDate: new Date(doc.uploadDate),
        metadata: doc.metadata ? {
          ...doc.metadata,
          expiryDate: doc.metadata.expiryDate ? new Date(doc.metadata.expiryDate) : undefined
        } : undefined
      }));
    }
  }

  private saveToStorage() {
    localStorage.setItem('kmrl_documents', JSON.stringify(this.documents));
  }

  // New method to add already processed documents
  addProcessedDocument(document: Document): void {
    this.documents.push(document);
    this.saveToStorage();
  }

  async processDocument(file: File): Promise<Document> {
    // Simulate AI processing
    const document: Document = {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: file.type,
      size: file.size,
      uploadDate: new Date(),
      status: 'processing',
      category: this.classifyDocument(file.name),
      storageLocation: 'active'
    };

    this.documents.push(document);
    this.saveToStorage();

    // Simulate processing delay
    setTimeout(() => {
      document.status = 'completed';
      document.extractedText = this.simulateOCR(file.name);
      document.metadata = this.generateMetadata(document.category);
      this.saveToStorage();
    }, 2000);

    return document;
  }

  private classifyDocument(filename: string): Document['category'] {
    const name = filename.toLowerCase();
    if (name.includes('invoice') || name.includes('bill') || name.includes('payment')) return 'finance';
    if (name.includes('drawing') || name.includes('blueprint') || name.includes('technical')) return 'engineering';
    if (name.includes('policy') || name.includes('employee') || name.includes('hr')) return 'hr';
    if (name.includes('contract') || name.includes('agreement') || name.includes('legal')) return 'legal';
    if (name.includes('report') || name.includes('operation') || name.includes('maintenance')) return 'operations';
    if (name.includes('maintenance') || name.includes('repair')) return 'maintenance';
    if (name.includes('certificate') || name.includes('compliance')) return 'compliance';
    return 'other';
  }

  private simulateOCR(filename: string): string {
    const sampleTexts = {
      finance: "Invoice #12345 dated 2024-01-15. Amount: ₹50,000. Payment due: 30 days.",
      engineering: "Technical Drawing #TD-001. Station Platform Design. Approved by Chief Engineer.",
      hr: "Employee Policy Document. Annual Leave Policy. Updated January 2024.",
      legal: "Service Agreement between KMRL and Contractor. Validity: 2 years.",
      operations: "Daily Operations Report. Date: 2024-01-15. All systems operational.",
      maintenance: "Maintenance Report - Equipment serviced successfully. Next service due in 3 months.",
      compliance: "Safety Certificate - All systems meet regulatory standards. Valid until 2026."
    };
    
    const category = this.classifyDocument(filename);
    return sampleTexts[category] || "Document processed successfully. Content extracted.";
  }

  private generateMetadata(category: Document['category']) {
    const metadata: Document['metadata'] = {};
    
    if (category === 'finance') {
      metadata.expiryDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
    } else if (category === 'engineering' || category === 'legal') {
      metadata.isLongTerm = true;
    } else if (category === 'operations' || category === 'maintenance') {
      metadata.expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    } else if (category === 'compliance') {
      metadata.expiryDate = new Date(Date.now() + 730 * 24 * 60 * 60 * 1000); // 2 years
      metadata.isLongTerm = true;
    }
    
    metadata.confidential = ['legal', 'finance', 'compliance'].includes(category);
    
    return metadata;
  }

  getDocuments(storageLocation?: Document['storageLocation']): Document[] {
    if (storageLocation) {
      return this.documents.filter(doc => doc.storageLocation === storageLocation);
    }
    return this.documents;
  }

  getStorageStats(): StorageStats {
    const stats = this.documents.reduce((acc, doc) => {
      acc[doc.storageLocation]++;
      acc.total++;
      return acc;
    }, { active: 0, archive: 0, waste: 0, total: 0 });
    
    return stats;
  }

  moveToArchive(documentId: string): boolean {
    const doc = this.documents.find(d => d.id === documentId);
    if (doc) {
      doc.storageLocation = 'archive';
      this.saveToStorage();
      return true;
    }
    return false;
  }

  moveToWaste(documentId: string): boolean {
    const doc = this.documents.find(d => d.id === documentId);
    if (doc) {
      doc.storageLocation = 'waste';
      this.saveToStorage();
      return true;
    }
    return false;
  }

  searchDocuments(query: string): Document[] {
    const searchTerm = query.toLowerCase();
    return this.documents.filter(doc => 
      doc.name.toLowerCase().includes(searchTerm) ||
      doc.extractedText?.toLowerCase().includes(searchTerm) ||
      doc.category.toLowerCase().includes(searchTerm)
    );
  }

  askAI(question: string): string {
    // Simulate AI response based on processed documents
    const responses = [
      `Based on the processed documents, I found relevant information about ${question.slice(0, 20)}...`,
      `According to the extracted data, the key points are: 1) Contract validity period, 2) Payment terms, 3) Service requirements.`,
      `The documents show that this relates to ${Math.random() > 0.5 ? 'operational procedures' : 'financial compliance'}.`,
      `From the analysis of uploaded documents, I can see patterns indicating regular maintenance schedules and compliance requirements.`
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Auto-archive expired documents
  autoArchiveExpired(): number {
    let count = 0;
    const now = new Date();
    
    this.documents.forEach(doc => {
      if (doc.metadata?.expiryDate && doc.metadata.expiryDate < now && doc.storageLocation === 'active') {
        doc.storageLocation = 'waste';
        count++;
      }
    });
    
    if (count > 0) {
      this.saveToStorage();
    }
    
    return count;
  }

  // Auto-archive permanent documents
  autoArchivePermanent(): number {
    let count = 0;
    
    this.documents.forEach(doc => {
      if (doc.metadata?.isLongTerm && doc.storageLocation === 'active' && 
          ['legal', 'compliance', 'engineering'].includes(doc.category)) {
        doc.storageLocation = 'archive';
        count++;
      }
    });
    
    if (count > 0) {
      this.saveToStorage();
    }
    
    return count;
  }
}

export const documentProcessor = new DocumentProcessor();