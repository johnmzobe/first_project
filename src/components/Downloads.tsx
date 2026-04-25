import { Download, FileText, CheckCircle2, XCircle, Play, Pause, Trash2, Clock, Check, GripVertical, ListOrdered, Search, X } from "lucide-react";
import { TRANSLATIONS, Language } from "../constants";
import { motion, AnimatePresence, Reorder } from "motion/react";
import { DownloadItem } from "../App";
import { useState } from "react";

interface DownloadsProps {
  lang: Language;
  downloads: DownloadItem[];
  onAction: (id: string, action: 'pause' | 'resume' | 'cancel' | 'delete' | 'retry') => void;
  onPlayAll: () => void;
  onReorder: (newOrder: DownloadItem[]) => void;
}

export default function Downloads({ lang, downloads, onAction, onPlayAll, onReorder }: DownloadsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const t = TRANSLATIONS[lang];

  const filteredDownloads = downloads.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.platform.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingVideos = downloads.filter(d => d.type === 'video' && d.status !== 'completed');

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col gap-4 mb-2 px-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-text-title">{t.downloads}</h2>
            <div className="bg-bg-input px-2 py-0.5 rounded flex items-center gap-1 text-[10px] font-bold text-text-muted border border-border-light">
              <ListOrdered size={10} />
              {t.queue}
            </div>
          </div>
          <span className="bg-brand-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
             {downloads.length}
          </span>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchDownloads}
            className="w-full bg-bg-input border border-border-light rounded-xl pl-10 pr-10 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all placeholder:text-text-faint"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-faint hover:text-text-body"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {pendingVideos.length > 0 && (
          <button
            onClick={onPlayAll}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-brand-primary text-white rounded-xl text-xs font-bold shadow-sm hover:bg-brand-primary/90 transition-all active:scale-[0.98]"
          >
            <Play size={14} fill="white" />
            {t.playAllVideos} ({pendingVideos.length})
          </button>
        )}
      </div>

      <div className="hint-box mb-2">
        <GripVertical size={12} className="inline mr-1" />
        {lang === Language.SWAHILI ? "Shikilia na uvute kubadilisha mpangilio wa vipakuliwa." : "Hold and drag to reorder downloads priority."}
      </div>

      <AnimatePresence mode="popLayout">
        {downloads.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="bg-bg-input p-6 rounded-full mb-4">
               <Download size={40} className="text-text-faint" />
            </div>
            <p className="text-text-muted font-medium text-sm">{t.noDownloads}</p>
          </motion.div>
        ) : (
          <Reorder.Group axis="y" values={filteredDownloads} onReorder={(newFiltered) => {
            // When reordering a filtered list, we need to map back to the original full list
            const newFullOrder = [...downloads];
            
            // Map the new positions of the filtered items back into the full list
            let filteredIdx = 0;
            newFullOrder.forEach((item, originalIdx) => {
              if (filteredDownloads.some(fd => fd.id === item.id)) {
                newFullOrder[originalIdx] = newFiltered[filteredIdx++];
              }
            });
            
            onReorder(newFullOrder);
          }} className="bg-bg-surface rounded-2xl overflow-hidden shadow-sm border border-border-light divide-y divide-border-subtle">
            {filteredDownloads.map((item) => (
              <Reorder.Item
                value={item}
                key={item.id}
                className="item-card-minimal !border-none hover:bg-bg-input/30 px-4 flex-col items-stretch cursor-grab active:cursor-grabbing bg-bg-surface"
              >
                <div className="flex gap-4 items-center w-full py-2">
                  <div className="text-text-faint flex-shrink-0">
                    <GripVertical size={20} />
                  </div>
                  
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-bg-input flex-shrink-0 relative">
                    <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover grayscale-[0.1]" />
                    {item.type === 'video' ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/5">
                        <Play size={14} fill="white" className="text-white" />
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                         <FileText size={18} className="text-brand-primary" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-text-body line-clamp-1 text-sm">{item.title}</h4>
                      <button 
                         onClick={(e) => {
                           e.stopPropagation();
                           onAction(item.id, 'delete');
                         }}
                         className="p-1 text-text-faint hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mt-0.5">
                       <span className="text-[9px] font-bold uppercase tracking-wider text-brand-primary">
                         {item.platform}
                       </span>
                       <span className="text-[9px] text-text-muted font-medium">• {item.size}</span>
                       {item.status === 'queued' && (
                         <span className="text-[9px] bg-bg-input text-text-muted font-bold px-1.5 py-0.5 rounded uppercase">
                           {t.queued}
                         </span>
                       )}
                    </div>
                    
                    <div className="mt-2">
                      {item.status === 'completed' && (
                        <span className="text-[10px] font-bold text-green-600 flex items-center gap-1 uppercase tracking-wide">
                          <Check size={12} strokeWidth={3} /> {t.completed}
                        </span>
                      )}
                      {item.status === 'error' && (
                        <span className="text-[10px] font-bold text-red-500 flex items-center gap-1 uppercase tracking-wide">
                          <XCircle size={12} strokeWidth={3} /> {(t as any)[item.errorKey || 'error']}
                        </span>
                      )}
                      {(item.status === 'downloading' || item.status === 'paused' || item.status === 'queued') && (
                        <div className="space-y-2 mt-3">
                          <div className="flex justify-between items-center text-[10px] font-bold text-text-muted uppercase tracking-tighter">
                             <div className="flex items-center gap-1.5">
                               {item.status === 'downloading' && <div className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-pulse" />}
                               <span>
                                 {item.status === 'paused' ? t.paused : 
                                  item.status === 'queued' ? t.queued :
                                  `${Math.floor(Math.random() * 30 + 10)}s ${t.remaining}`}
                               </span>
                             </div>
                             <span className="text-brand-primary font-mono">{item.progress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-border-light rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${item.progress}%` }}
                              className={`h-full ${item.status === 'paused' ? 'bg-text-faint' : 'bg-brand-primary'}`}
                              transition={{ duration: 0.5 }}
                            ></motion.div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 ml-2">
                    {item.status === 'downloading' && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onAction(item.id, 'pause');
                        }}
                        className="p-2 bg-bg-input text-text-body rounded-full hover:bg-border-light transition-colors"
                      >
                        <Pause size={14} fill="currentColor" />
                      </button>
                    )}
                    {(item.status === 'paused' || item.status === 'queued') && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onAction(item.id, 'resume');
                        }}
                        className="p-2 bg-brand-secondary text-brand-primary rounded-full hover:bg-blue-100 transition-colors"
                      >
                        <Play size={14} fill="currentColor" />
                      </button>
                    )}
                    {item.status === 'error' && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onAction(item.id, 'retry');
                        }}
                        className="px-3 py-1 bg-red-50 text-red-600 text-[10px] font-bold rounded-full hover:bg-red-100 transition-colors border border-red-100 uppercase tracking-tight"
                      >
                         {t.retry}
                      </button>
                    )}
                  </div>
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>
        )}
      </AnimatePresence>
    </div>
  );
}
