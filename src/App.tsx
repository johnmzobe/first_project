import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./components/Home";
import Downloads from "./components/Downloads";
import Settings from "./components/Settings";
import { Language, TRANSLATIONS } from "./constants";

export interface DownloadItem {
  id: string;
  title: string;
  thumbnail: string;
  size: string;
  status: 'downloading' | 'completed' | 'paused' | 'error' | 'queued';
  progress: number;
  type: 'video' | 'document';
  platform: string;
  errorKey?: keyof typeof TRANSLATIONS[Language.ENGLISH];
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem("app_lang") as Language) || Language.SWAHILI;
  });
  const [storagePath, setStoragePath] = useState("/Download/MpakuziPro/");
  const [storageType, setStorageType] = useState<'internal' | 'sd'>('internal');
  const [downloads, setDownloads] = useState<DownloadItem[]>(() => {
    const saved = localStorage.getItem("active_downloads");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("app_lang", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("active_downloads", JSON.stringify(downloads));
  }, [downloads]);

  // Max concurrent downloads
  const MAX_CONCURRENT = 2;

  // Manage queue automatically
  useEffect(() => {
    setDownloads(prev => {
      let downloadingCount = prev.filter(d => d.status === 'downloading').length;
      
      return prev.map(item => {
        if (item.status === 'queued' && downloadingCount < MAX_CONCURRENT) {
          downloadingCount++;
          return { ...item, status: 'downloading' };
        }
        return item;
      });
    });
  }, [downloads.length]); // Check whenever the list changes

  // Simulate download progress
  useEffect(() => {
    const timer = setInterval(() => {
      setDownloads(prev => {
        let downloadingCount = prev.filter(d => d.status === 'downloading').length;
        
        return prev.map(item => {
          // If we have space, start a queued one
          if (item.status === 'queued' && downloadingCount < MAX_CONCURRENT) {
            downloadingCount++;
            return { ...item, status: 'downloading' };
          }

          if (item.status === 'downloading' && item.progress < 100) {
            // 5% chance to simulate a random error
            if (Math.random() < 0.05) {
              const errors: (keyof typeof TRANSLATIONS[Language.ENGLISH])[] = ['errorNetwork', 'errorPrivate', 'errorInvalid'];
              return {
                ...item,
                status: 'error',
                errorKey: errors[Math.floor(Math.random() * errors.length)]
              };
            }

            const nextProgress = Math.min(100, item.progress + Math.floor(Math.random() * 5) + 1);
            return {
              ...item,
              progress: nextProgress,
              status: nextProgress === 100 ? 'completed' : 'downloading'
            };
          }
          return item;
        });
      });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const handleDownloadStart = (metadata: any) => {
    const newItem: DownloadItem = {
      ...metadata,
      status: 'queued',
      progress: 0
    };
    setDownloads([newItem, ...downloads]);
  };

  const handleAction = (id: string, action: 'pause' | 'resume' | 'cancel' | 'delete' | 'retry') => {
    if (action === 'delete') {
      setDownloads(downloads.filter(d => d.id !== id));
      return;
    }

    setDownloads(downloads.map(item => {
      if (item.id === id) {
        if (action === 'pause') return { ...item, status: 'paused' };
        if (action === 'resume' || action === 'retry') return { ...item, status: 'queued', errorKey: undefined };
        if (action === 'cancel') return { ...item, status: 'error', errorKey: 'error' };
      }
      return item;
    }));
  };

  const handlePlayAllVideos = () => {
    setDownloads(prev => prev.map(item => {
      if (item.type === 'video' && (item.status !== 'completed' && item.status !== 'downloading' && item.status !== 'queued')) {
        return { ...item, status: 'queued' as const, errorKey: undefined };
      }
      return item;
    }));
  };

  const handleReorder = (newOrder: DownloadItem[]) => {
    setDownloads(newOrder);
  };

  return (
    <Router>
      <Layout lang={lang}>
        <Routes>
          <Route path="/" element={<Home lang={lang} onDownloadStart={handleDownloadStart} />} />
          <Route path="/downloads" element={
            <Downloads 
              lang={lang} 
              downloads={downloads} 
              onAction={handleAction} 
              onPlayAll={handlePlayAllVideos} 
              onReorder={handleReorder}
            />
          } />
          <Route path="/settings" element={
            <Settings
              lang={lang}
              onLanguageChange={setLang}
              storagePath={storagePath}
              onStorageChange={setStoragePath}
              storageType={storageType}
              onStorageTypeChange={setStorageType}
            />
          } />
        </Routes>
      </Layout>
    </Router>
  );
}
