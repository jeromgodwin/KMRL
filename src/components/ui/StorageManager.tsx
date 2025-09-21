import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Archive, Trash2, FileText, Calendar, Shield } from 'lucide-react';
import { documentProcessor, Document } from '@/lib/documentProcessor';
import { translations, Language } from '@/lib/translations';

interface StorageManagerProps {
  language: Language;
  documents: Document[];
  onDocumentMoved: () => void;
}

export const StorageManager: React.FC<StorageManagerProps> = ({ language, documents, onDocumentMoved }) => {
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [confirmAction, setConfirmAction] = useState<'archive' | 'waste' | null>(null);
  const t = translations[language];

  const handleConfirmAction = () => {
    if (!selectedDoc || !confirmAction) return;

    if (confirmAction === 'archive') {
      documentProcessor.moveToArchive(selectedDoc.id);
    } else {
      documentProcessor.moveToWaste(selectedDoc.id);
    }

    setConfirmAction(null);
    setSelectedDoc(null);
    onDocumentMoved();
  };

  const getCategoryColor = (category: Document['category']) => {
    const colors = {
      finance: 'bg-green-100 text-green-800',
      engineering: 'bg-blue-100 text-blue-800',
      hr: 'bg-purple-100 text-purple-800',
      legal: 'bg-red-100 text-red-800',
      operations: 'bg-orange-100 text-orange-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[category];
  };

  const getStorageColor = (storage: Document['storageLocation']) => {
    const colors = {
      active: 'bg-green-500',
      archive: 'bg-blue-500',
      waste: 'bg-red-500'
    };
    return colors[storage];
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t.documentManagement}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-red-800 hover:bg-red-700 text-white">
                  <Archive className="h-4 w-4 mr-2" />
                  {t.archiveDocument}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t.confirmArchive}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <p>Select documents to move to archive storage:</p>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {documents.filter(doc => doc.storageLocation === 'active').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span className="text-sm">{doc.name}</span>
                          <Badge className={getCategoryColor(doc.category)}>{doc.category}</Badge>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedDoc(doc);
                            setConfirmAction('archive');
                            handleConfirmAction();
                          }}
                        >
                          Archive
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t.moveToWasteStorage}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t.confirmWaste}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <p>Select documents to move to waste storage:</p>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {documents.filter(doc => doc.storageLocation === 'active').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span className="text-sm">{doc.name}</span>
                          <Badge className={getCategoryColor(doc.category)}>{doc.category}</Badge>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedDoc(doc);
                            setConfirmAction('waste');
                            handleConfirmAction();
                          }}
                        >
                          Move to Waste
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t.storageStatus}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['active', 'archive', 'waste'].map((storage) => (
              <div key={storage} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-3 h-3 rounded-full ${getStorageColor(storage as Document['storageLocation'])}`}></div>
                  <h3 className="font-semibold capitalize">
                    {storage === 'active' ? t.activeStorage : 
                     storage === 'archive' ? t.archiveStorage : t.wasteStorage}
                  </h3>
                </div>
                <div className="space-y-2">
                  {documents.filter(doc => doc.storageLocation === storage).slice(0, 3).map(doc => (
                    <div key={doc.id} className="flex items-center gap-2 text-sm">
                      <FileText className="h-3 w-3" />
                      <span className="truncate">{doc.name}</span>
                      {doc.metadata?.confidential && <Shield className="h-3 w-3 text-red-500" />}
                    </div>
                  ))}
                  {documents.filter(doc => doc.storageLocation === storage).length > 3 && (
                    <div className="text-xs text-gray-500">
                      +{documents.filter(doc => doc.storageLocation === storage).length - 3} more
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};