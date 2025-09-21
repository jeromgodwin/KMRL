import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LanguageToggle } from '@/components/LanguageToggle';
import { translations, Language } from '@/lib/translations';

interface LoginProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onLogin: (username: string) => void;
}

export const Login: React.FC<LoginProps> = ({ language, onLanguageChange, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const t = translations[language];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      onLogin(username);
    }
  };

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
            <LanguageToggle language={language} onToggle={onLanguageChange} />
            <span>{t.customerSupport}</span>
            <span>{t.overview}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto py-20 px-4">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{t.userLogin}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{t.username}</label>
                  <Input
                    type="text"
                    placeholder={t.usernamePlaceholder}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t.password}</label>
                  <Input
                    type="password"
                    placeholder={t.passwordPlaceholder}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-red-800 hover:bg-red-700">
                  {t.login}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-red-800 text-white p-8 mt-20">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-bold mb-4">{t.downloadMobileApps}</h3>
            <ul className="space-y-2 text-sm">
              <li>mSevanam Android App</li>
              <li>mSevanam iOS App</li>
              <li>Digital Diary Android App</li>
              <li>Digital Diary iOS App</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4">{t.importantLinks}</h3>
            <ul className="space-y-2 text-sm">
              <li>{t.governmentOfKerala}</li>
              <li>{t.documentPortalLink}</li>
              <li>{t.dashboardPortal}</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4">{t.information}</h3>
            <ul className="space-y-2 text-sm">
              <li>{t.aboutPortal}</li>
              <li>{t.hyperlinkPolicy}</li>
              <li>{t.privacyPolicy}</li>
              <li>{t.disclaimer}</li>
              <li>{t.copyrightPolicy}</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};