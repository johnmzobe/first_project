import { Globe, HardDrive, FolderOpen, Info, ShieldCheck, ChevronRight, Check, X } from "lucide-react";
import { TRANSLATIONS, Language } from "../constants";

interface SettingsProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  storagePath: string;
  onStorageChange: (path: string) => void;
  storageType: 'internal' | 'sd';
  onStorageTypeChange: (type: 'internal' | 'sd') => void;
}

export default function Settings({
  lang,
  onLanguageChange,
  storagePath,
  onStorageChange,
  storageType,
  onStorageTypeChange
}: SettingsProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="space-y-8 pb-20">
      <h2 className="text-xl font-bold text-text-title px-1">{t.settings}</h2>

      {/* Language Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 px-1">
          <Globe size={18} className="text-brand-primary" />
          <h3 className="text-sm font-bold text-text-title">{t.language}</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onLanguageChange(Language.SWAHILI)}
            className={`py-3 rounded-xl font-bold text-xs transition-all border ${
              lang === Language.SWAHILI
                ? "bg-brand-secondary border-brand-primary text-text-accent"
                : "bg-bg-surface border-border-light text-text-muted"
            }`}
          >
            Kiswahili
          </button>
          <button
            onClick={() => onLanguageChange(Language.ENGLISH)}
            className={`py-3 rounded-xl font-bold text-xs transition-all border ${
              lang === Language.ENGLISH
                ? "bg-brand-secondary border-brand-primary text-text-accent"
                : "bg-bg-surface border-border-light text-text-muted"
            }`}
          >
            English
          </button>
        </div>
      </section>

      {/* Storage Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 px-1">
          <HardDrive size={18} className="text-brand-primary" />
          <h3 className="text-sm font-bold text-text-title">{t.storage}</h3>
        </div>

        <div className="bg-bg-surface rounded-2xl overflow-hidden shadow-sm border border-border-light">
          <div className="p-4 space-y-4">
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{t.selectStorage}</p>
            
            <div className="space-y-2">
              <button
                onClick={() => onStorageTypeChange('internal')}
                className={`w-full p-4 rounded-xl flex items-center justify-between border transition-all ${
                  storageType === 'internal'
                    ? "bg-bg-input border-brand-primary"
                    : "bg-bg-surface border-border-light"
                }`}
              >
                <div className="flex items-center gap-3">
                   <HardDrive size={16} className={storageType === 'internal' ? 'text-brand-primary' : 'text-text-faint'} />
                   <div className="text-left">
                      <p className="text-xs font-bold text-text-body">{t.internalStorage}</p>
                      <p className="text-[9px] text-text-muted">32GB Free / 128GB</p>
                   </div>
                </div>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${storageType === 'internal' ? 'border-brand-primary bg-brand-primary' : 'border-text-faint'}`}>
                  {storageType === 'internal' && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
                </div>
              </button>

              <button
                 disabled
                className="w-full p-4 rounded-xl flex items-center justify-between border border-border-subtle bg-bg-input/50 opacity-50 grayscale"
              >
                <div className="flex items-center gap-3">
                   <FolderOpen size={16} className="text-text-faint" />
                   <div className="text-left">
                      <p className="text-xs font-bold text-text-faint">{t.sdCard}</p>
                      <p className="text-[9px] text-text-faint">Not Available</p>
                   </div>
                </div>
                <div className="w-4 h-4 rounded-full border border-border-subtle"></div>
              </button>
            </div>
          </div>

        <div className="p-4 bg-bg-input border-t border-border-light">
          <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2 block">{t.folderPath}</label>
          <div className="space-y-2">
            <div className={`flex items-center bg-bg-surface border rounded-lg px-3 py-2 transition-all ${storagePath.startsWith('/') ? 'border-border-light' : 'border-red-300 bg-red-50'}`}>
               <input 
                 type="text"
                 value={storagePath}
                 onChange={(e) => onStorageChange(e.target.value)}
                 className="text-xs font-mono text-text-body w-full outline-none bg-transparent"
                 placeholder="/path/to/folder"
               />
               <button 
                 onClick={() => {
                   const simulatedPaths = ['/Download/MpakuziPro/', '/Storage/Videos/', '/DCIM/Camera/', '/SDCard/Downloads/'];
                   const randomPath = simulatedPaths[Math.floor(Math.random() * simulatedPaths.length)];
                   onStorageChange(randomPath);
                 }}
                 className="text-brand-primary hover:bg-brand-secondary p-1 rounded transition-colors ml-2"
                 title="Browse"
               >
                 <FolderOpen size={16} />
               </button>
            </div>
            {storagePath && (
              <p className={`text-[9px] font-bold flex items-center gap-1 ${storagePath.startsWith('/') ? 'text-green-600' : 'text-red-500'}`}>
                {storagePath.startsWith('/') ? (
                  <><Check size={10} strokeWidth={3} /> Path is valid and writable</>
                ) : (
                  <><X size={10} strokeWidth={3} /> Invalid path: must start with /</>
                )}
              </p>
            )}
          </div>
        </div>
        </div>
        
        <div className="hint-box">
          Unaweza kubadilisha folda ya kuhifadhi kwenye mipangilio ya simu.
        </div>
      </section>

      <div className="text-center pb-8 pt-4">
        <p className="text-[9px] text-text-faint font-semibold uppercase tracking-widest">Minimalist Edition</p>
      </div>
    </div>
  );
}
