import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LanguageToggle } from '@/components/LanguageToggle';
import { EnhancedDocumentUpload } from '@/components/EnhancedDocumentUpload';
import { SearchInterface } from '@/components/SearchInterface';
import { AIAssistant } from '@/components/AIAssistant';
import { StorageManager } from '@/components/StorageManager';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Archive, Trash2, BarChart3, Users, Activity, Zap, AlertTriangle } from 'lucide-react';
import { documentProcessor, Document, StorageStats } from '@/lib/documentProcessor';
import { translations, Language } from '@/lib/translations';

interface DashboardProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  username: string;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ language, onLanguageChange, username, onLogout }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchResults, setSearchResults] = useState<Document[]>([]);
  const [storageStats, setStorageStats] = useState<StorageStats>({ active: 0, archive: 0, waste: 0, total: 0 });
  const [activeTab, setActiveTab] = useState<'home' | 'documents' | 'reports' | 'archive'>('home');
  const [autoProcessingStats, setAutoProcessingStats] = useState({ archived: 0, expired: 0 });
  const t = translations[language];

  useEffect(() => {
    refreshData();
    // Run auto-processing on load
    runAutoProcessing();
  }, []);

  const refreshData = () => {
    setDocuments(documentProcessor.getDocuments());
    setStorageStats(documentProcessor.getStorageStats());
  };

  const runAutoProcessing = () => {
    const archivedCount = documentProcessor.autoArchivePermanent();
    const expiredCount = documentProcessor.autoArchiveExpired();
    setAutoProcessingStats({ archived: archivedCount, expired: expiredCount });
    if (archivedCount > 0 || expiredCount > 0) {
      refreshData();
    }
  };

  const handleDocumentProcessed = (document: Document) => {
    refreshData();
  };

  const handleSearchResults = (results: Document[]) => {
    setSearchResults(results);
  };

  const handleDocumentMoved = () => {
    refreshData();
  };

  const renderHome = () => (
    <div className="space-y-6">
      {/* Auto-processing Alert */}
      {(autoProcessingStats.archived > 0 || autoProcessingStats.expired > 0) && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-blue-800">AI Auto-Processing Complete</span>
            </div>
            <p className="text-sm text-blue-700 mt-1">
              {autoProcessingStats.archived > 0 && `${autoProcessingStats.archived} permanent documents archived. `}
              {autoProcessingStats.expired > 0 && `${autoProcessingStats.expired} expired documents moved to waste.`}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t.totalDocuments}</p>
                <p className="text-3xl font-bold">{storageStats.total}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t.activeDocuments}</p>
                <p className="text-3xl font-bold text-green-600">{storageStats.active}</p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t.archivedDocuments}</p>
                <p className="text-3xl font-bold text-blue-600">{storageStats.archive}</p>
              </div>
              <Archive className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t.wasteDocuments}</p>
                <p className="text-3xl font-bold text-red-600">{storageStats.waste}</p>
              </div>
              <Trash2 className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Interface */}
      <SearchInterface language={language} onSearchResults={handleSearchResults} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enhanced Document Upload */}
        <div className="lg:col-span-1">
          <EnhancedDocumentUpload language={language} onDocumentProcessed={handleDocumentProcessed} />
        </div>
        
        {/* AI Assistant */}
        <div className="lg:col-span-1">
          <AIAssistant language={language} />
        </div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {searchResults.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5" />
                    <div>
                      <p className="font-medium">{doc.name}</p>
                      <p className="text-sm text-gray-600">{doc.extractedText?.slice(0, 100)}...</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={doc.storageLocation === 'active' ? 'default' : 'secondary'}>
                      {doc.storageLocation}
                    </Badge>
                    <Badge variant="outline">{doc.category}</Badge>
                    {doc.metadata?.confidential && (
                      <Badge variant="destructive" className="text-xs">Confidential</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent AI Processing Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {documents.slice(-5).reverse().map(doc => (
              <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    doc.storageLocation === 'archive' ? 'bg-blue-500' : 
                    doc.storageLocation === 'waste' ? 'bg-red-500' : 'bg-green-500'
                  }`}></div>
                  <FileText className="h-4 w-4" />
                  <div>
                    <p className="text-sm font-medium">{doc.name}</p>
                    <p className="text-xs text-gray-600">
                      {doc.uploadDate.toLocaleDateString()} - AI classified as {doc.category}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {doc.storageLocation === 'archive' ? 'Auto-Archived' : 
                   doc.storageLocation === 'waste' ? 'Auto-Expired' : 'Active'}
                </Badge>
              </div>
            ))}
            {documents.length === 0 && (
              <p className="text-center text-gray-500 py-4">No documents processed yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderDocuments = () => (
    <StorageManager 
      language={language} 
      documents={documents} 
      onDocumentMoved={handleDocumentMoved} 
    />
  );

  const renderReports = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            AI Processing Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-4">Document Categories</h3>
              <div className="space-y-3">
                {['maintenance', 'legal', 'finance', 'compliance', 'engineering', 'operations'].map(category => {
                  const count = documents.filter(d => d.category === category).length;
                  return (
                    <div key={category} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="capitalize">{category}</span>
                      <Badge>{count} docs</Badge>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Storage Distribution</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                  <span>Active Storage</span>
                  <Badge className="bg-green-100 text-green-800">{storageStats.active}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                  <span>Archive Storage</span>
                  <Badge className="bg-blue-100 text-blue-800">{storageStats.archive}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 rounded">
                  <span>Waste Storage</span>
                  <Badge className="bg-red-100 text-red-800">{storageStats.waste}</Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-blue-600" />
              AI Processing Capabilities
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>• OCR text extraction from images and PDFs</div>
              <div>• Automatic document classification</div>
              <div>• Expiry date detection and auto-archiving</div>
              <div>• Multilingual support (English/Malayalam)</div>
              <div>• Intelligent storage recommendations</div>
              <div>• Content-based search and retrieval</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderArchive = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Archive className="h-5 w-5" />
          {t.archive}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {documents.filter(doc => doc.storageLocation === 'archive').map(doc => (
            <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5" />
                <div>
                  <p className="font-medium">{doc.name}</p>
                  <p className="text-sm text-gray-600">
                    Archived on {doc.uploadDate.toLocaleDateString()}
                    {doc.metadata?.isLongTerm && ' • Long-term storage'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{doc.category}</Badge>
                {doc.metadata?.confidential && (
                  <Badge variant="destructive" className="text-xs">Confidential</Badge>
                )}
              </div>
            </div>
          ))}
          {documents.filter(doc => doc.storageLocation === 'archive').length === 0 && (
            <p className="text-center text-gray-500 py-8">No archived documents</p>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-red-800 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white text-red-800 px-3 py-1 rounded font-bold">KMRL</div>
            <div>
              <h1 className="text-xl font-bold">{t.documentPortal}</h1>
              <p className="text-sm opacity-90">{t.kmrlSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <nav className="flex gap-6">
              <Button 
                variant="ghost" 
                className={`text-white hover:bg-white/10 ${activeTab === 'home' ? 'bg-white/20' : ''}`}
                onClick={() => setActiveTab('home')}
              >
                {t.home}
              </Button>
              <Button 
                variant="ghost" 
                className={`text-white hover:bg-white/10 ${activeTab === 'documents' ? 'bg-white/20' : ''}`}
                onClick={() => setActiveTab('documents')}
              >
                {t.documents}
              </Button>
              <Button 
                variant="ghost" 
                className={`text-white hover:bg-white/10 ${activeTab === 'reports' ? 'bg-white/20' : ''}`}
                onClick={() => setActiveTab('reports')}
              >
                {t.reports}
              </Button>
              <Button 
                variant="ghost" 
                className={`text-white hover:bg-white/10 ${activeTab === 'archive' ? 'bg-white/20' : ''}`}
                onClick={() => setActiveTab('archive')}
              >
                {t.archive}
              </Button>
            </nav>
            <LanguageToggle language={language} onToggle={onLanguageChange} />
            <span className="text-sm">Welcome, {username}</span>
            <Button variant="ghost" onClick={onLogout} className="text-white hover:bg-white/10">
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto py-8 px-4">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'documents' && renderDocuments()}
        {activeTab === 'reports' && renderReports()}
        {activeTab === 'archive' && renderArchive()}
      </main>
    </div>
  );
};