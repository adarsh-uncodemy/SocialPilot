import { useEffect, useState } from 'react';
import { addHours, format, startOfHour } from 'date-fns';
import { Sparkles, X, Wand2 } from 'lucide-react';
import { api } from '../api.js';
import { PLATFORMS } from '../constants.jsx';
import { useToast } from '../context/ToastContext.jsx';

const TONES = ['friendly', 'professional', 'witty', 'inspirational'];

export default function PostModal({ post, defaultDate, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!post?._id;
  const start = post?.scheduledAt ? new Date(post.scheduledAt) : defaultDate || startOfHour(addHours(new Date(), 1));

  const [content, setContent] = useState(post?.content || '');
  const [platforms, setPlatforms] = useState(post?.platforms || []);
  const [when, setWhen] = useState(format(start, "yyyy-MM-dd'T'HH:mm"));
  const [busy, setBusy] = useState(false);

  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('friendly');
  const [aiBusy, setAiBusy] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const toggle = (id) => setPlatforms((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const limit = platforms.length ? Math.min(...platforms.map((p) => PLATFORMS[p].limit)) : null;
  const over = limit && content.length > limit;

  const save = async (mode) => {
    if (over) return toast(`Your post is over the ${limit}-character limit for the selected platforms`, 'err');
    setBusy(true);
    try {
      const payload = {
        content,
        platforms,
        status: mode === 'schedule' ? 'scheduled' : 'draft',
        scheduledAt: when ? new Date(when).toISOString() : undefined,
      };
      const saved = editing
        ? await api(`/posts/${post._id}`, { method: 'PUT', body: payload })
        : await api('/posts', { method: 'POST', body: payload });
      if (mode === 'now') await api(`/posts/${saved._id}/publish`, { method: 'POST' });
      toast(mode === 'now' ? 'Published' : mode === 'schedule' ? 'Post scheduled' : 'Draft saved');
      onSaved();
    } catch (e) {
      toast(e.message, 'err');
      setBusy(false);
    }
  };

  const generate = async () => {
    setAiBusy(true);
    try {
      const d = await api('/ai/caption', { method: 'POST', body: { topic, tone, platform: platforms[0] || 'instagram', count: 3 } });
      setSuggestions(d.captions);
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pm-title">
        <div className="modal-head">
          <h2 id="pm-title">{editing ? 'Edit post' : 'Create post'}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        <div className="modal-body">
          <div className="modal-col">
            <span className="label" id="pl">Post to</span>
            <div className="plat-pick" role="group" aria-labelledby="pl" style={{ marginTop: 8 }}>
              {Object.entries(PLATFORMS).map(([id, p]) => (
                <button key={id} type="button" className={platforms.includes(id) ? 'on' : ''} aria-pressed={platforms.includes(id)} onClick={() => toggle(id)}>
                  <span className="plat" style={{ background: p.color, width: 22, height: 22 }}><p.Icon size={12} /></span>
                  {p.short}
                </button>
              ))}
            </div>

            <div className="field">
              <label htmlFor="pc">Caption</label>
              <textarea id="pc" className="textarea" value={content} onChange={(e) => setContent(e.target.value)} placeholder="What do you want to share?" />
              <div className={`count ${over ? 'over' : ''}`}>{content.length}{limit ? ` / ${limit}` : ''}</div>
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="pw">Publish on</label>
              <input id="pw" type="datetime-local" className="input" value={when} onChange={(e) => setWhen(e.target.value)} />
            </div>
          </div>

          <div className="modal-col">
            <h3 style={{ fontSize: 17, display: 'flex', gap: 8, alignItems: 'center' }}><Sparkles size={18} color="#3354f4" /> Caption ideas</h3>
            <p className="hint" style={{ color: 'var(--ink-3)', fontSize: 13.5, margin: '4px 0 14px' }}>Describe the post and pick a tone. We will write three options.</p>
            <div className="field">
              <label htmlFor="pt">What is the post about?</label>
              <input id="pt" className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. our autumn sale" />
            </div>
            <div className="field">
              <label htmlFor="ptone">Tone</label>
              <select id="ptone" className="select" value={tone} onChange={(e) => setTone(e.target.value)}>
                {TONES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <button type="button" className="btn btn-dark" style={{ width: '100%' }} disabled={aiBusy || !topic.trim()} onClick={generate}>
              <Wand2 size={17} />{aiBusy ? 'Writing…' : 'Generate captions'}
            </button>
            {suggestions.map((s, i) => (
              <div className="sugg" key={i}>
                {s}
                <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setContent(s)}>Use this caption</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-foot">
          <button className="btn btn-ghost" disabled={busy || !content.trim()} onClick={() => save('draft')}>Save draft</button>
          <button className="btn btn-ghost" disabled={busy || !content.trim() || !platforms.length} onClick={() => save('now')}>Publish now</button>
          <button className="btn btn-primary" disabled={busy || !content.trim() || !platforms.length} onClick={() => save('schedule')}>
            {editing && post.status === 'scheduled' ? 'Save changes' : 'Schedule post'}
          </button>
        </div>
      </div>
    </div>
  );
}
