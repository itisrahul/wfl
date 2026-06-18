'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { Section, PostCategory } from '@/lib/types';

// ─── Types ────────────────────────────────────────────────────────────────────
interface SectionBlock { id: number; type: Section['type']; text: string; items: string[] }
interface PostMeta {
  title: string; slug: string; excerpt: string; category: PostCategory;
  tag: string; icon: string; readTime: number; date: string;
  tags: string; calcLabel: string; calcUrl: string; coverImage: string;
}
interface PostListItem { slug: string; title: string; file: string }
type PostList = Record<string, PostListItem[]>

// ─── Constants ────────────────────────────────────────────────────────────────
const HWT = 'https://healthwealthtools.com';
const today = new Date().toISOString().split('T')[0];

const TAGS: Record<PostCategory, string[]> = {
  health:    ['Weight Loss','Body & Weight','Sleep','Fitness','Health','Nutrition'],
  finance:   ['Investing','SIP','Debt','Retirement','FIRE','Finance','Budgeting'],
  nutrition: ['Nutrition','Diet','Gut Health','Weight Loss'],
  lifestyle: ['Lifestyle','FIRE','Habits','Mindset'],
};

const CALCS = [
  { group:'Health', opts:[
    ['health/bmi','BMI Calculator'],['health/calories','Calorie Calculator'],
    ['health/weight-loss','Weight Loss Calculator'],['health/macros','Macro Calculator'],
    ['health/sleep','Sleep Calculator'],['health/water','Water Intake Calculator'],
    ['health/heart-rate','Heart Rate Calculator'],['health/body-fat','Body Fat Calculator'],
    ['health/ideal-weight','Ideal Weight Calculator'],['health/steps','Steps Calculator'],
    ['health/calories-burned','Calories Burned Calculator'],['health/age','Age Calculator'],
    ['health/due-date','Due Date Calculator'],
  ]},
  { group:'Finance', opts:[
    ['finance/compound','Compound Interest Calculator'],['finance/sip','SIP Calculator'],
    ['finance/loan','Loan / EMI Calculator'],['finance/retirement','Retirement Calculator'],
    ['finance/fire','FIRE Calculator'],['finance/budget','Budget Calculator'],
    ['finance/net-worth','Net Worth Calculator'],['finance/debt-payoff','Debt Payoff Calculator'],
    ['finance/income-tax','Income Tax Calculator'],['finance/salary','Salary Calculator'],
    ['finance/inflation','Inflation Calculator'],['finance/gst','GST Calculator'],
    ['finance/savings-goal','Savings Goal Calculator'],['finance/tip','Tip Calculator'],
  ]},
];

const CAT_COLORS: Record<PostCategory,string> = {
  health:'bg-teal-500', finance:'bg-amber-500', nutrition:'bg-green-500', lifestyle:'bg-purple-500'
};

const SEC_COLORS: Record<string,string> = {
  intro:'bg-teal-500', h2:'bg-purple-500', h3:'bg-purple-400',
  p:'bg-gray-400', ul:'bg-blue-500', ol:'bg-blue-500',
  quote:'bg-amber-500', callout:'bg-emerald-500', image:'bg-pink-500',
};

const EMOJI_GROUPS = [
  { label:'Health', emojis:['🏃','💪','🧘','❤️','🩺','🥗','💧','😴','🧬','⚖️','🏋️','🚴','🤸','🫀','🧠','💊','🩻','🌡️','🦷','👁️'] },
  { label:'Finance', emojis:['💰','📈','💹','🏦','🪙','💳','🏠','🚀','📊','💼','🧾','🔥','🌅','🏛️','💸','🎯','⏳','🤝','📉','💡'] },
  { label:'Food', emojis:['🥩','🍛','🌾','🍎','🥦','🧈','🍬','🥚','🍽️','🫙','🥜','🍇','🫐','🥑','🍋','🌿','🧄','🫚','🥛','🍵'] },
  { label:'Lifestyle', emojis:['🧠','🔄','⚖️','🌳','💙','🧘','🌿','⏰','📚','🎯','🏡','✈️','🎨','🎵','🌞','🌙','🦋','🌊','🏔️','🌸'] },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const toSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const newSection = (type: Section['type']): SectionBlock => ({ id: Date.now()+Math.random(), type, text:'', items:[''] });

function parsePostFile(content: string): { meta: Partial<PostMeta>; sections: SectionBlock[] } {
  const g = (key: string) => { const m = content.match(new RegExp(`${key}:\\s*['"\`]([^'"\`]+)['"\`]`)); return m?.[1] ?? ''; };
  const sections: SectionBlock[] = [];
  const bodyMatch = content.match(/body:\s*\[([\s\S]*?)\],?\s*\};/);
  if (bodyMatch) {
    const bodyStr = bodyMatch[1];
    const blockRe = /\{\s*type:\s*'(\w+)'(?:,\s*text:\s*(['"`])([\s\S]*?)\2)?(?:,\s*items:\s*\[([\s\S]*?)\])?\s*\}/g;
    let m: RegExpExecArray | null;
    while ((m = blockRe.exec(bodyStr)) !== null) {
      const type = m[1] as Section['type'];
      const text = m[3]?.replace(/\\'/g,"'").replace(/\\`/g,'`') ?? '';
      const itemsRaw = m[4] ?? '';
      const items: string[] = [];
      if (itemsRaw) {
        const itemRe = /'((?:[^'\\]|\\.)*)'/g;
        let im: RegExpExecArray | null;
        while ((im = itemRe.exec(itemsRaw)) !== null) items.push(im[1].replace(/\\'/g, "'"));
      }
      if (!items.length) items.push('');
      sections.push({ id: Date.now()+Math.random(), type, text, items: items.length ? items : [''] });
    }
  }
  const readTimeMatch = content.match(/readTime:\s*(\d+)/);
  const tagsMatch = content.match(/tags:\s*\[([^\]]*)\]/);
  const tagsArr: string[] = [];
  if (tagsMatch) {
    const tagRe = /'([^']+)'/g;
    let tm: RegExpExecArray | null;
    while ((tm = tagRe.exec(tagsMatch[1])) !== null) tagsArr.push(tm[1]);
  }
  const calcMatch = content.match(/hwtCalc:\s*\{[^}]*label:\s*'([^']+)'[^}]*url:\s*`[^/]+\/([^`]+)`/);

  return {
    meta: {
      slug: g('slug'), title: g('title'), excerpt: g('excerpt'),
      category: (g('category') || 'health') as PostCategory,
      tag: g('tag'), icon: g('icon'),
      readTime: readTimeMatch ? parseInt(readTimeMatch[1]) : 7,
      date: g('date'), tags: tagsArr.join(', '),
      calcLabel: calcMatch?.[1] ?? '', calcUrl: calcMatch?.[2] ?? '',
      coverImage: '',
    },
    sections,
  };
}

function generateTS(meta: PostMeta, sections: SectionBlock[]): string {
  const tags = meta.tags.split(',').map(t=>t.trim()).filter(Boolean);
  const calcLine = meta.calcUrl ? `  hwtCalc: { label: '${meta.calcLabel||meta.calcUrl}', url: \`\${H}/${meta.calcUrl}\` },` : '';
  const bodyLines = sections.map(s => {
    if (s.type==='ul'||s.type==='ol') {
      return `    { type: '${s.type}', items: [${s.items.map(i=>`'${i.replace(/\\/g,'\\\\').replace(/'/g,"\\'")}'`).join(', ')}] },`;
    }
    if (s.type==='image') return `    { type: 'p', text: '![image](${s.text})' },`;
    return `    { type: '${s.type}', text: '${s.text.replace(/\\/g,'\\\\').replace(/'/g,"\\'")}' },`;
  }).join('\n');

  return `import type { Post } from '@/lib/types';
const H = '${HWT}';

const post: Post = {
  slug:     '${meta.slug}',
  title:    '${meta.title.replace(/'/g,"\\'")}',
  excerpt:  '${meta.excerpt.replace(/'/g,"\\'")}',
  category: '${meta.category}',
  tag:      '${meta.tag}',
  icon:     '${meta.icon}',
  readTime: ${meta.readTime},
  date:     '${meta.date}',
  tags:     [${tags.map(t=>`'${t}'`).join(', ')}],
${calcLine}
  body: [
${bodyLines}
  ],
};

export default post;
`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────
const inputCls = 'w-full text-sm px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-teal-400 transition-colors';
const Field = ({label,children}:{label:string;children:React.ReactNode}) => (
  <div className="mb-3">
    <label className="block text-[11px] font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</label>
    {children}
  </div>
);

function EmojiPicker({ onSelect }: { onSelect: (e:string)=>void }) {
  const [tab, setTab] = useState(0);
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg p-3 w-64">
      <div className="flex gap-1 mb-2 flex-wrap">
        {EMOJI_GROUPS.map((g,i)=>(
          <button key={g.label} onClick={()=>setTab(i)}
            className={`text-[11px] px-2 py-0.5 rounded-md transition-all ${tab===i?'bg-teal-500 text-white':'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
            {g.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-10 gap-0.5">
        {EMOJI_GROUPS[tab].emojis.map(e=>(
          <button key={e} onClick={()=>onSelect(e)} title={e}
            className="text-lg p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}

function ImageUpload({ onUploaded }: { onUploaded: (url:string)=>void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setUploading(true); setError('');
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/editor/upload', { method:'POST', body:fd });
      const data = await res.json();
      if (data.url) onUploaded(data.url);
      else setError(data.error || 'Upload failed');
    } catch { setError('Upload failed'); }
    setUploading(false);
  };

  return (
    <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-4 text-center"
      onDragOver={e=>{e.preventDefault()}}
      onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)upload(f);}}>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={e=>{const f=e.target.files?.[0];if(f)upload(f);}} />
      <p className="text-2xl mb-1">🖼️</p>
      <p className="text-xs text-gray-500 mb-2">Drag & drop or click to upload</p>
      <button onClick={()=>ref.current?.click()} disabled={uploading}
        className="text-xs px-3 py-1.5 bg-teal-500 text-white rounded-lg hover:bg-teal-600 disabled:opacity-50 transition-all">
        {uploading ? 'Uploading…' : 'Choose image'}
      </button>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      <p className="text-[10px] text-gray-400 mt-2">PNG, JPG, WebP · Max 5MB</p>
    </div>
  );
}

function SectionCard({ s, idx, total, onChange, onRemove, onMove }: {
  s: SectionBlock; idx: number; total: number;
  onChange: (id:number, f:'text'|'items', v:string|string[])=>void;
  onRemove: (id:number)=>void;
  onMove: (id:number, dir:-1|1)=>void;
}) {
  const isList = s.type==='ul'||s.type==='ol';
  const isImg  = s.type==='image';
  const color  = SEC_COLORS[s.type] ?? 'bg-gray-400';
  const placeholders: Record<string,string> = {
    intro:'Opening paragraph — state the problem or surprising fact...',
    h2:'Section heading', h3:'Sub-section heading',
    p:'Paragraph text...', quote:'Key quote or memorable insight...',
    callout:'Describe what the calculator does — appears in the CTA box',
    image:'Image URL or upload below',
  };

  return (
    <div className="border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden mb-2 group">
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800/60">
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded text-white ${color}`}>{s.type}</span>
        <span className="text-[10px] text-gray-400">#{idx+1}</span>
        <div className="ml-auto flex items-center gap-1">
          <button disabled={idx===0} onClick={()=>onMove(s.id,-1)}
            className="w-6 h-6 flex items-center justify-center rounded text-gray-400 disabled:opacity-20 hover:bg-gray-200 dark:hover:bg-gray-700 text-xs">↑</button>
          <button disabled={idx===total-1} onClick={()=>onMove(s.id,1)}
            className="w-6 h-6 flex items-center justify-center rounded text-gray-400 disabled:opacity-20 hover:bg-gray-200 dark:hover:bg-gray-700 text-xs">↓</button>
          <button onClick={()=>onRemove(s.id)}
            className="w-6 h-6 flex items-center justify-center rounded text-gray-400 hover:bg-red-50 hover:text-red-500 text-xs ml-1">✕</button>
        </div>
      </div>

      <div className="p-3 bg-white dark:bg-gray-900">
        {isImg ? (
          <div className="space-y-2">
            <input className={inputCls} value={s.text} placeholder="Paste image URL or upload below"
              onChange={e=>onChange(s.id,'text',e.target.value)} />
            {s.text && <img src={s.text} alt="preview" className="max-h-32 rounded-lg object-contain border border-gray-100" />}
            <ImageUpload onUploaded={url=>onChange(s.id,'text',url)} />
          </div>
        ) : isList ? (
          <div>
            {s.items.map((item,j)=>(
              <div key={j} className="flex gap-2 mb-1.5 items-start">
                <span className="text-gray-400 text-xs mt-2 w-4 flex-shrink-0">{s.type==='ol'?`${j+1}.`:'•'}</span>
                <textarea rows={1} value={item} placeholder={`Item ${j+1}`}
                  onChange={e=>{const it=[...s.items];it[j]=e.target.value;onChange(s.id,'items',it);}}
                  className={`${inputCls} flex-1 resize-none leading-snug`} />
                <button onClick={()=>{if(s.items.length>1){const it=s.items.filter((_,k)=>k!==j);onChange(s.id,'items',it);}}}
                  className="text-gray-300 hover:text-red-400 mt-2 text-xs px-1">✕</button>
              </div>
            ))}
            <button onClick={()=>onChange(s.id,'items',[...s.items,''])}
              className="text-xs text-teal-600 hover:underline mt-1 flex items-center gap-1">
              <span>+</span> Add item
            </button>
          </div>
        ) : (
          <textarea
            rows={s.type==='h2'||s.type==='h3'?1:s.type==='callout'?2:3}
            value={s.text} placeholder={placeholders[s.type]||''}
            onChange={e=>onChange(s.id,'text',e.target.value)}
            className={`${inputCls} resize-none leading-relaxed ${s.type==='h2'?'font-bold text-base':s.type==='h3'?'font-semibold':''}`}
          />
        )}
      </div>
    </div>
  );
}

function Preview({ meta, sections }: { meta: PostMeta; sections: SectionBlock[] }) {
  return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      {meta.coverImage && <img src={meta.coverImage} alt="cover" className="w-full h-40 object-cover rounded-xl mb-6" />}
      <div className="flex items-center gap-2 mb-4">
        <span className={`text-[11px] font-bold px-2.5 py-1 rounded text-white ${CAT_COLORS[meta.category]}`}>{meta.tag||'Tag'}</span>
        <span className="text-xs text-gray-400">{meta.date}</span>
        <span className="text-xs text-gray-400">·</span>
        <span className="text-xs text-gray-400">{meta.readTime} min read</span>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3 leading-snug">{meta.icon} {meta.title||'Untitled'}</h1>
      <p className="text-base text-gray-500 dark:text-gray-400 italic border-l-4 border-gray-200 pl-4 mb-6 leading-relaxed">{meta.excerpt}</p>

      {sections.map((s,i)=>{
        switch(s.type){
          case 'intro':   return <p key={i} className="text-base leading-8 text-gray-600 dark:text-gray-400 mb-4">{s.text}</p>;
          case 'h2':      return <h2 key={i} className="text-xl font-bold mt-6 mb-3 text-gray-900 dark:text-gray-100">{s.text}</h2>;
          case 'h3':      return <h3 key={i} className="text-base font-semibold mt-4 mb-2 text-gray-800 dark:text-gray-200">{s.text}</h3>;
          case 'p':       return <p key={i} className="text-sm leading-7 mb-4 text-gray-700 dark:text-gray-300">{s.text}</p>;
          case 'ul':      return <ul key={i} className="list-disc pl-5 mb-4 space-y-1">{s.items.map((it,j)=><li key={j} className="text-sm text-gray-700 dark:text-gray-300 leading-6">{it}</li>)}</ul>;
          case 'ol':      return <ol key={i} className="list-decimal pl-5 mb-4 space-y-1">{s.items.map((it,j)=><li key={j} className="text-sm text-gray-700 dark:text-gray-300 leading-6">{it}</li>)}</ol>;
          case 'quote':   return <blockquote key={i} className="border-l-4 border-teal-500 pl-4 py-1 my-4 text-gray-500 italic text-sm">{s.text}</blockquote>;
          case 'image':   return s.text?<img key={i} src={s.text} alt="" className="w-full rounded-xl my-4 object-cover max-h-64"/>:null;
          case 'callout': return (
            <div key={i} className="flex gap-3 bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 rounded-xl p-4 my-4">
              <span className="text-xl flex-shrink-0">🧮</span>
              <div><p className="font-bold text-teal-700 text-sm mb-0.5">{meta.calcLabel||'Calculator'}</p>
              <p className="text-xs text-gray-500">{s.text}</p></div>
            </div>
          );
          default: return null;
        }
      })}
    </div>
  );
}

// ─── Main Editor ──────────────────────────────────────────────────────────────
export function ArticleEditor() {
  const emptyMeta: PostMeta = { title:'',slug:'',excerpt:'',category:'health',tag:'',icon:'',readTime:7,date:today,tags:'',calcLabel:'',calcUrl:'',coverImage:'' };

  const [meta, setMeta]         = useState<PostMeta>(emptyMeta);
  const [sections, setSections] = useState<SectionBlock[]>([]);
  const [mode, setMode]         = useState<'edit'|'preview'>('edit');
  const [status, setStatus]     = useState('');
  const [saving, setSaving]     = useState(false);
  const [postList, setPostList] = useState<PostList>({});
  const [listLoading, setListLoading] = useState(true);
  const [activePost, setActivePost]   = useState<string|null>(null); // "cat/file"
  const [showEmoji, setShowEmoji]     = useState(false);
  const [showCoverUpload, setShowCoverUpload] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string|null>(null);
  const [dirty, setDirty]       = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');

  // Load post list
  const loadList = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await fetch('/api/editor');
      const data = await res.json();
      setPostList(data.posts || {});
    } catch { setStatus('Failed to load posts'); }
    setListLoading(false);
  }, []);

  useEffect(() => { loadList(); }, [loadList]);

  const setField = (field: keyof PostMeta, value: string|number) => {
    setMeta(m => {
      const next = { ...m, [field]: value };
      if (field==='title' && !activePost) next.slug = toSlug(value as string);
      return next;
    });
    setDirty(true);
  };

  const addSection = (type: Section['type']) => {
    setSections(s => [...s, newSection(type)]);
    setDirty(true);
    // Auto-scroll
    setTimeout(() => {
      const el = document.getElementById('sections-end');
      el?.scrollIntoView({ behavior:'smooth' });
    }, 100);
  };

  const updateSection = useCallback((id:number, f:'text'|'items', v:string|string[]) => {
    setSections(s => s.map(sec => sec.id===id ? {...sec,[f]:v} : sec));
    setDirty(true);
  }, []);

  const removeSection = useCallback((id:number) => {
    setSections(s => s.filter(sec => sec.id!==id));
    setDirty(true);
  }, []);

  const moveSection = useCallback((id:number, dir:-1|1) => {
    setSections(s => {
      const i = s.findIndex(sec=>sec.id===id);
      if ((dir===-1&&i===0)||(dir===1&&i===s.length-1)) return s;
      const n = [...s];
      [n[i],n[i+dir]]=[n[i+dir],n[i]];
      return n;
    });
    setDirty(true);
  }, []);

  // Load a post for editing
  const loadPost = async (cat: string, file: string, key: string) => {
    if (dirty && !confirm('You have unsaved changes. Discard them?')) return;
    try {
      const res = await fetch(`/api/editor/${file}?cat=${cat}&file=${file}`);
      const data = await res.json();
      if (!data.content) { setStatus('Could not load post'); return; }
      const { meta: pm, sections: ps } = parsePostFile(data.content);
      setMeta({ ...emptyMeta, ...pm });
      setSections(ps);
      setActivePost(key);
      setMode('edit');
      setDirty(false);
      setStatus('');
    } catch { setStatus('Failed to load post'); }
  };

  const newPost = () => {
    if (dirty && !confirm('You have unsaved changes. Discard them?')) return;
    setMeta(emptyMeta);
    setSections([]);
    setActivePost(null);
    setMode('edit');
    setDirty(false);
    setStatus('');
  };

  // Save post
  const save = async () => {
    if (!meta.title || !meta.slug || !meta.category) {
      setStatus('Title, slug, and category are required'); return;
    }
    setSaving(true);
    try {
      const tsContent = generateTS(meta, sections);
      const res = await fetch(`/api/editor/${meta.slug}`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ category:meta.category, slug:meta.slug, tsContent }),
      });
      const data = await res.json();
      if (data.ok) {
        setStatus('Saved!');
        setDirty(false);
        setActivePost(`${meta.category}/${data.file}`);
        await loadList();
        setTimeout(()=>setStatus(''),3000);
      } else { setStatus(data.error||'Save failed'); }
    } catch { setStatus('Save failed'); }
    setSaving(false);
  };

  // Delete post
  const deletePost = async (cat: string, slug: string, key: string) => {
    try {
      await fetch(`/api/editor/${slug}`, {
        method:'DELETE',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({category:cat,slug}),
      });
      if (activePost===key) { setMeta(emptyMeta); setSections([]); setActivePost(null); }
      await loadList();
      setDeleteConfirm(null);
      setStatus('Post deleted');
      setTimeout(()=>setStatus(''),3000);
    } catch { setStatus('Delete failed'); }
  };

  const tags = TAGS[meta.category] || [];
  const totalPosts = Object.values(postList).flat().length;

  return (
    <div className="flex h-[calc(100vh-160px)] gap-0 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">

      {/* ══ LEFT: Post List ══════════════════════════════════════════════════════ */}
      <div className="w-60 flex-shrink-0 flex flex-col bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">

        {/* List header */}
        <div className="p-3 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">All Posts ({totalPosts})</span>
            <button onClick={newPost}
              className="text-xs px-2.5 py-1 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-all font-medium">
              + New
            </button>
          </div>
          <select value={filterCat} onChange={e=>setFilterCat(e.target.value)}
            className="w-full text-xs px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300">
            <option value="all">All categories</option>
            <option value="health">Health</option>
            <option value="finance">Finance</option>
            <option value="nutrition">Nutrition</option>
            <option value="lifestyle">Lifestyle</option>
          </select>
        </div>

        {/* Post list */}
        <div className="flex-1 overflow-y-auto">
          {listLoading ? (
            <div className="p-4 text-center text-xs text-gray-400">Loading...</div>
          ) : (
            Object.entries(postList)
              .filter(([cat]) => filterCat==='all' || cat===filterCat)
              .map(([cat, posts]) => (
                <div key={cat}>
                  <div className="px-3 py-1.5 sticky top-0 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded text-white ${CAT_COLORS[cat as PostCategory]}`}>{cat}</span>
                    <span className="text-[10px] text-gray-400 ml-1">{posts.length}</span>
                  </div>
                  {posts.map(p => {
                    const key = `${cat}/${p.file}`;
                    const isActive = activePost===key;
                    return (
                      <div key={key}
                        className={`group flex items-start gap-2 px-3 py-2 cursor-pointer border-b border-gray-100 dark:border-gray-800 transition-all ${isActive?'bg-teal-50 dark:bg-teal-950/30':'hover:bg-white dark:hover:bg-gray-800'}`}
                        onClick={()=>loadPost(cat,p.file,key)}>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-medium leading-snug truncate ${isActive?'text-teal-700 dark:text-teal-400':'text-gray-700 dark:text-gray-300'}`}>{p.title}</p>
                          <p className="text-[10px] text-gray-400 font-mono truncate mt-0.5">{p.slug}</p>
                        </div>
                        <button
                          onClick={e=>{e.stopPropagation();setDeleteConfirm(key);}}
                          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs px-1 flex-shrink-0 transition-all">
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))
          )}
          {!listLoading && totalPosts===0 && (
            <div className="p-4 text-center text-xs text-gray-400">No posts yet.<br/>Click + New to create one.</div>
          )}
        </div>
      </div>

      {/* ══ MIDDLE: Meta Sidebar ═════════════════════════════════════════════════ */}
      <div className="w-56 flex-shrink-0 flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
        <div className="p-3 border-b border-gray-100 dark:border-gray-800">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Post Details</p>
        </div>
        <div className="p-3 flex-1">

          <Field label="Title">
            <input className={inputCls} value={meta.title} placeholder="Post title" onChange={e=>setField('title',e.target.value)} />
          </Field>

          <Field label="Slug (URL)">
            <input className={`${inputCls} font-mono text-xs`} value={meta.slug} placeholder="post-slug" onChange={e=>setField('slug',e.target.value)} />
          </Field>

          <Field label="Excerpt">
            <textarea className={`${inputCls} resize-none`} rows={3} value={meta.excerpt}
              placeholder="1–2 sentence summary shown in search results and cards"
              onChange={e=>setField('excerpt',e.target.value)} />
          </Field>

          <Field label="Category">
            <select className={inputCls} value={meta.category} onChange={e=>setField('category',e.target.value as PostCategory)}>
              <option value="health">Health</option>
              <option value="finance">Finance</option>
              <option value="nutrition">Nutrition</option>
              <option value="lifestyle">Lifestyle</option>
            </select>
          </Field>

          <Field label="Tag">
            <div className="grid grid-cols-2 gap-1">
              {tags.map(t=>(
                <button key={t} onClick={()=>setField('tag',t)}
                  className={`text-[11px] px-2 py-1 rounded-lg border text-left transition-all ${meta.tag===t?'bg-teal-500 text-white border-teal-500':'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-teal-300'}`}>
                  {t}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Icon (emoji)">
            <div className="relative">
              <div className="flex gap-1">
                <button onClick={()=>setShowEmoji(!showEmoji)}
                  className={`${inputCls} text-xl text-center w-12 flex-shrink-0`}>
                  {meta.icon||'➕'}
                </button>
                <input className={`${inputCls} flex-1`} value={meta.icon} maxLength={4}
                  placeholder="or type" onChange={e=>setField('icon',e.target.value)} />
              </div>
              {showEmoji && (
                <div className="absolute top-10 left-0 z-50">
                  <EmojiPicker onSelect={e=>{setField('icon',e);setShowEmoji(false);}} />
                </div>
              )}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <Field label="Read time (min)">
              <input className={inputCls} type="number" value={meta.readTime} min={1} max={60}
                onChange={e=>setField('readTime',Number(e.target.value))} />
            </Field>
            <Field label="Date">
              <input className={inputCls} type="date" value={meta.date} onChange={e=>setField('date',e.target.value)} />
            </Field>
          </div>

          <Field label="Tags (comma separated)">
            <input className={inputCls} value={meta.tags} placeholder="weight loss, calories"
              onChange={e=>setField('tags',e.target.value)} />
          </Field>

          <div className="border-t border-gray-100 dark:border-gray-800 my-3 pt-3">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Calculator Link</p>
          </div>

          <Field label="Calculator">
            <select className={inputCls} value={meta.calcUrl}
              onChange={e=>{
                const opt = (e.target as HTMLSelectElement).options[(e.target as HTMLSelectElement).selectedIndex];
                setField('calcUrl',e.target.value);
                setField('calcLabel',opt.text==='— none —'?'':opt.text);
              }}>
              <option value="">— none —</option>
              {CALCS.map(g=>(
                <optgroup key={g.group} label={g.group}>
                  {g.opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}
                </optgroup>
              ))}
            </select>
          </Field>

          {meta.calcUrl && (
            <Field label="Label override">
              <input className={inputCls} value={meta.calcLabel} onChange={e=>setField('calcLabel',e.target.value)} />
            </Field>
          )}

          <div className="border-t border-gray-100 dark:border-gray-800 my-3 pt-3">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Cover Image</p>
          </div>

          {meta.coverImage ? (
            <div className="relative mb-2">
              <img src={meta.coverImage} alt="cover" className="w-full h-20 object-cover rounded-lg" />
              <button onClick={()=>setField('coverImage','')}
                className="absolute top-1 right-1 bg-black/50 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">✕</button>
            </div>
          ) : (
            <button onClick={()=>setShowCoverUpload(!showCoverUpload)}
              className="w-full text-xs px-3 py-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-400 hover:border-teal-400 hover:text-teal-500 transition-all mb-2">
              + Add cover image
            </button>
          )}

          {showCoverUpload && (
            <ImageUpload onUploaded={url=>{setField('coverImage',url);setShowCoverUpload(false);}} />
          )}
        </div>
      </div>

      {/* ══ RIGHT: Editor / Preview ═══════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-gray-900">

        {/* Toolbar */}
        <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex-wrap">
          <span className="text-[11px] text-gray-400 mr-1 flex-shrink-0">Add:</span>
          {(['intro','h2','h3','p','ul','ol','quote','callout','image'] as Section['type'][]).map(t=>(
            <button key={t} onClick={()=>addSection(t)}
              className={`text-[11px] px-2 py-0.5 rounded-md border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-teal-400 hover:text-teal-600 transition-all flex-shrink-0`}>
              {t}
            </button>
          ))}
          <div className="flex-1" />
          <div className="flex gap-1 flex-shrink-0">
            <button onClick={()=>setMode('edit')}
              className={`text-xs px-3 py-1 rounded-lg border transition-all ${mode==='edit'?'bg-teal-500 text-white border-teal-500':'border-gray-200 dark:border-gray-600 text-gray-500'}`}>
              Edit
            </button>
            <button onClick={()=>setMode('preview')}
              className={`text-xs px-3 py-1 rounded-lg border transition-all ${mode==='preview'?'bg-teal-500 text-white border-teal-500':'border-gray-200 dark:border-gray-600 text-gray-500'}`}>
              Preview
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {mode==='edit' ? (
            <div className="p-4">
              {sections.length===0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <p className="text-4xl mb-3">✏️</p>
                  <p className="text-gray-500 text-sm font-medium">Start writing</p>
                  <p className="text-gray-400 text-xs mt-1">Click a section type in the toolbar above</p>
                  <div className="flex flex-wrap gap-1 justify-center mt-4 max-w-xs">
                    {['intro','h2','p','ul','quote','callout'].map(t=>(
                      <button key={t} onClick={()=>addSection(t as Section['type'])}
                        className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-teal-50 hover:text-teal-600 transition-all">
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {sections.map((s,i)=>(
                    <SectionCard key={s.id} s={s} idx={i} total={sections.length}
                      onChange={updateSection} onRemove={removeSection} onMove={moveSection} />
                  ))}
                  <div id="sections-end" />
                </>
              )}
            </div>
          ) : (
            <Preview meta={meta} sections={sections} />
          )}
        </div>

        {/* Bottom bar */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <button onClick={save} disabled={saving}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-all flex items-center gap-2">
            {saving ? <><span className="animate-spin">⟳</span> Saving…</> : <>💾 {activePost?'Update Post':'Save Post'}</>}
          </button>
          {dirty && !saving && <span className="text-xs text-amber-500">● Unsaved changes</span>}
          {status && <span className={`text-xs font-medium ${status.includes('fail')||status.includes('Failed')||status.includes('required')?'text-red-500':'text-teal-600'}`}>{status}</span>}
          <span className="ml-auto text-xs text-gray-400">{sections.length} section{sections.length!==1?'s':''}</span>
        </div>
      </div>

      {/* ══ Delete confirmation modal ════════════════════════════════════════════ */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 max-w-sm w-full mx-4 shadow-xl">
            <p className="font-bold text-gray-900 dark:text-gray-100 mb-2">Delete this post?</p>
            <p className="text-sm text-gray-500 mb-4">This will permanently delete the file and remove it from the index. This cannot be undone.</p>
            <div className="flex gap-2">
              <button onClick={()=>setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 transition-all">
                Cancel
              </button>
              <button onClick={()=>{
                const [cat] = deleteConfirm.split('/');
                const slug = deleteConfirm.replace(`${cat}/`,'').replace('.ts','');
                deletePost(cat, slug, deleteConfirm);
              }}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl text-sm transition-all">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
