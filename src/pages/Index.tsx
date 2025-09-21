import React, { useState } from 'react';
import { Login } from './Login';
import { Dashboard } from './Dashboard';
import { Language } from '@/lib/translations';

export default function Index() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [language, setLanguage] = useState<Language>('en');

  const handleLogin = (user: string) => {
    setUsername(user);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
  };

  if (!isLoggedIn) {
    return (
      <Login 
        language={language}
        onLanguageChange={handleLanguageChange}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <Dashboard
      language={language}
      onLanguageChange={handleLanguageChange}
      username={username}
      onLogout={handleLogout}
    />
  );
}