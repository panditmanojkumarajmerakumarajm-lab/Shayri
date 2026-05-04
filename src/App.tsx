/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  Heart, 
  Plus, 
  Search, 
  Copy, 
  Share2, 
  Trash2, 
  X, 
  Check,
  MessageCircle,
  Menu,
  Moon,
  Instagram
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Category = 'Love' | 'Sad' | 'Attitude' | 'Bhakti' | 'All';

interface Shayari {
  id: string;
  title: string;
  category: Category;
  content: string;
  createdAt: number;
}

const CATEGORIES: Category[] = ['All', 'Love', 'Sad', 'Attitude', 'Bhakti'];

const DEFAULT_SHAYARI: Shayari[] = [
  {
    id: '1',
    title: 'Broken Dreams',
    category: 'Sad',
    content: 'Tute hue sapne aur bikhre hue dil,\nKabhi kabhi sab kuch lagta hai mushkil.',
    createdAt: Date.now() - 10000,
  },
  {
    id: '2',
    title: 'Attitude King',
    category: 'Attitude',
    content: 'Hum wo nahi jo duniya ko dikhate hain,\nHum wo hain jo duniya ko rasta dikhate hain.',
    createdAt: Date.now() - 20000,
  },
  {
    id: '3',
    title: 'Pyaar Ka Ehsas',
    category: 'Love',
    content: 'Mohabbat bhi unhi se hoti hai,\nJinse milne ki koi umeed nahi hoti.',
    createdAt: Date.now() - 30000,
  }
];

export default function App() {
  const [shayaris, setShayaris] = useState<Shayari[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Shayari Form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('Love');
  const [newContent, setNewContent] = useState('');

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('black_heart_shayari');
    if (saved) {
      try {
        setShayaris(JSON.parse(saved));
      } catch (e) {
        setShayaris(DEFAULT_SHAYARI);
      }
    } else {
      setShayaris(DEFAULT_SHAYARI);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (shayaris.length > 0) {
      localStorage.setItem('black_heart_shayari', JSON.stringify(shayaris));
    }
  }, [shayaris]);

  // Filtering Logic
  const filteredShayaris = useMemo(() => {
    return shayaris
      .filter(s => {
        const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
        const matchesSearch = s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             s.content.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [shayaris, searchTerm, selectedCategory]);

  const handleAddShayari = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    const newItem: Shayari = {
      id: crypto.randomUUID(),
      title: newTitle,
      category: newCategory === 'All' ? 'Love' : newCategory,
      content: newContent,
      createdAt: Date.now(),
    };

    setShayaris([newItem, ...shayaris]);
    setIsModalOpen(false);
    setNewTitle('');
    setNewContent('');
    setNewCategory('Love');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this shayari?')) {
      setShayaris(shayaris.filter(s => s.id !== id));
    }
  };

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleWhatsAppShare = (content: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(content)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-red-600/30">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-600/20">
              <Heart className="w-5 h-5 text-white fill-current" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tighter sm:text-2xl font-serif">
              BLACK HEART <span className="text-red-600">SHAYARI</span>
            </h1>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-zinc-900 hover:bg-red-600 text-white px-4 py-2 rounded-full transition-all duration-300 font-medium active:scale-95 shadow-xl border border-zinc-800"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Shayari</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input 
              type="text"
              placeholder="Search emotions..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-red-600/50 transition-all text-white placeholder:text-zinc-600"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-6 py-2 rounded-full border transition-all duration-300 ${
                  selectedCategory === cat 
                    ? 'bg-red-600 border-red-600 text-white' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Shayari Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredShayaris.map((s) => (
              <motion.div
                layout
                key={s.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative bg-[#0a0a0a] border border-zinc-800 rounded-3xl p-6 hover:border-red-600/30 transition-all duration-500 hover:shadow-[0_0_40px_-15px_rgba(220,38,38,0.3)]"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded bg-zinc-900 text-zinc-500`}>
                    {s.category}
                  </span>
                  <button 
                    onClick={() => handleDelete(s.id)}
                    className="text-zinc-700 hover:text-red-500 transition-colors p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <h3 className="text-xl font-bold text-zinc-100 mb-3 group-hover:text-red-500 transition-colors">
                  {s.title}
                </h3>
                
                <p className="text-zinc-200 leading-relaxed italic whitespace-pre-wrap mb-8 font-serif text-lg">
                  "{s.content}"
                </p>

                <div className="flex items-center justify-between border-t border-zinc-800/50 pt-4 mt-auto">
                  <span className="text-[10px] text-zinc-600">
                    {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopy(s.content, s.id)}
                      className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white relative"
                      title="Copy"
                    >
                      {copiedId === s.id ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleWhatsAppShare(s.content)}
                      className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-green-500"
                      title="Share to WhatsApp"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredShayaris.length === 0 && (
          <div className="text-center py-20 bg-zinc-900/50 border border-dashed border-zinc-800 rounded-3xl mt-10">
            <p className="text-zinc-500">No shayari found in this emotion.</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 py-10 border-t border-zinc-900 bg-[#050505]">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="flex justify-center gap-6 mb-6">
            <Instagram className="w-6 h-6 text-zinc-600 hover:text-red-500 cursor-pointer" />
            <MessageCircle className="w-6 h-6 text-zinc-600 hover:text-red-500 cursor-pointer" />
          </div>
          <p className="text-zinc-600 text-sm">
            © {new Date().getFullYear()} Black Heart Shayari. Crafted with pain & code.
          </p>
        </div>
      </footer>

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6">
                <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <h2 className="text-3xl font-bold text-white mb-6 pr-10 font-serif">
                Write Your <span className="text-red-600">Soul</span>
              </h2>

              <form onSubmit={handleAddShayari} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Title</label>
                  <input 
                    required
                    type="text" 
                    placeholder="E.g. Broken Soul..."
                    className="w-full bg-black border border-zinc-800 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-red-600/50 text-white"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Category</label>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewCategory(c as Category)}
                        className={`py-2 px-4 rounded-xl border text-sm transition-all ${
                          newCategory === c 
                            ? 'bg-red-600 border-red-600 text-white' 
                            : 'bg-black border-zinc-800 text-zinc-500 hover:border-zinc-700'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Poetry</label>
                  <textarea 
                    required
                    rows={4}
                    placeholder="Write your shayari here..."
                    className="w-full bg-black border border-zinc-800 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-red-600/50 text-white resize-none"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-red-600/20 transition-all active:scale-95"
                >
                  Publish Shayari
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
