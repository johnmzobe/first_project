import { useState, useEffect } from "react";
import { Search, Link as LinkIcon, History, Trash2, Download as DownloadIcon, Info, Layers, Play } from "lucide-react";
import { TRANSLATIONS, Language } from "../constants";
import { motion } from "motion/react";
import axios from "axios";

interface HomeProps {
  lang: Language;
  onDownloadStart: (metadata: any) => void;
}

export default function Home({ lang, onDownloadStart }: HomeProps) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [extractedMetadata, setExtractedMetadata] = useState<any | null>(null);
  const [selectedResolution, setSelectedResolution] = useState<string>("");
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const saved = localStorage.getItem("download_history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const handleExtract = async () => {
    if (!url) return;
    setLoading(true);
    setExtractedMetadata(null);
    try {
      const response = await axios.post("/api/extract", { url });
      const metadata = response.data;
      
      if (metadata.type === 'video' && metadata.resolutions?.length > 0) {
        setExtractedMetadata(metadata);
        setSelectedResolution(metadata.resolutions[0]);
      } else {
        startDownload(metadata);
      }
      
      const newHistory = [metadata, ...history.slice(0, 9)];
      setHistory(newHistory);
      localStorage.setItem("download_history", JSON.stringify(newHistory));
    } catch (err) {
      alert(t.error);
    } finally {
      setLoading(false);
    }
  };

  const startDownload = (metadata: any, resolution?: string) => {
    const finalMetadata = {
      ...metadata,
      title: resolution ? `${metadata.title} [${resolution}]` : metadata.title,
      selectedResolution: resolution
    };
    onDownloadStart(finalMetadata);
    setUrl("");
    setExtractedMetadata(null);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("download_history");
  };

  return (
    <div className="space-y-8">
      {/* Search Input Area */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-text-title px-1">{t.home}</h2>
        
        <div className="hint-box">
          {t.instructions} {t.platformsSupported}
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={!!extractedMetadata}
            placeholder={t.pasteLink}
            className="w-full bg-bg-input border border-border-light rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all placeholder:text-text-faint disabled:opacity-50"
          />
          
          {!extractedMetadata ? (
            <button
              onClick={handleExtract}
              disabled={loading || !url}
              className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                loading || !url
                  ? "bg-bg-input text-text-faint cursor-not-allowed"
                  : "bg-brand-primary text-white hover:bg-brand-primary/90 active:scale-[0.98]"
              }`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <DownloadIcon size={18} strokeWidth={2.5} />
              )}
              <span>{loading ? t.extracting : t.download}</span>
            </button>
          ) : (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-bg-input p-4 rounded-xl space-y-4 border border-brand-primary/20"
            >
              <div className="flex gap-3 items-center">
                <img src={extractedMetadata.thumbnail} className="w-12 h-12 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-text-title truncate">{extractedMetadata.title}</p>
                  <p className="text-[10px] text-text-muted">{extractedMetadata.platform}</p>
                </div>
                <button 
                  onClick={() => setExtractedMetadata(null)}
                  className="text-text-faint p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{t.selectResolution}</p>
                <div className="grid grid-cols-2 gap-2">
                  {extractedMetadata.resolutions.map((res: string) => (
                    <button
                      key={res}
                      onClick={() => setSelectedResolution(res)}
                      className={`py-2 rounded-lg text-xs font-bold border transition-all ${
                        selectedResolution === res
                          ? "bg-brand-primary text-white border-brand-primary shadow-sm"
                          : "bg-white text-text-body border-border-light"
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => startDownload(extractedMetadata, selectedResolution)}
                className="w-full py-3 bg-brand-primary text-white rounded-lg text-sm font-bold shadow-md hover:bg-brand-primary/90 transition-all"
              >
                {t.confirmDownload}
              </button>
            </motion.div>
          )}
        </div>
      </section>

      {/* History */}
      {history.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest">
              {t.history}
            </h3>
            <button
              onClick={clearHistory}
              className="text-[10px] font-bold text-red-500 hover:bg-red-50 px-2 py-1 rounded transition-colors"
            >
              {t.clearHistory}
            </button>
          </div>
          
          <div className="bg-bg-surface rounded-2xl overflow-hidden shadow-sm border border-border-light">
            {history.map((item, idx) => (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
                key={item.id + idx}
                className="item-card-minimal border-none hover:bg-bg-input/50 px-4"
              >
                <div className="w-12 h-12 rounded-lg bg-bg-input flex-shrink-0 relative overflow-hidden">
                  <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover grayscale-[0.2]" />
                   {item.type === 'video' && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                       <Play size={10} fill="white" className="text-white" />
                     </div>
                   )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-text-body truncate">{item.title}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-bold text-brand-primary uppercase tracking-tighter">{item.platform}</span>
                    <span className="text-[10px] text-text-muted font-medium">• {item.size}</span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setUrl(item.url);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="p-2 text-text-faint hover:text-brand-primary transition-colors"
                >
                  <DownloadIcon size={18} />
                </button>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
