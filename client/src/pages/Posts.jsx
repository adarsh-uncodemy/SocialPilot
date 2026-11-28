import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useComposer, usePostsChanged, notifyPostsChanged } from '../context/ComposerContext.jsx';
import PostItem from '../components/PostItem.jsx';

const TABS = [['', 'All'], ['scheduled', 'Scheduled'], ['published', 'Published'], ['draft', 'Drafts'], ['failed', 'Failed']];

export default function Posts() {
  const toast = useToast();
  const { openComposer } = useComposer();
  const [status, setStatus] = useState('');
  const [posts, setPosts] = useState(null);

  const load = useCallback(async () => {
    try { setPosts(await api(`/posts${status ? `?status=${status}` : ''}`)); }
    catch (e) { toast(e.message, 'err'); setPosts([]); }
  }, [status, toast]);
  useEffect(() => { setPosts(null); load(); }, [load]);
  usePostsChanged(load);

  const remove = async (post) => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try { await api(`/posts/${post._id}`, { method: 'DELETE' }); toast('Post deleted'); notifyPostsChanged(); }
    catch (e) { toast(e.message, 'err'); }
  };
  const publish = async (post) => {
    try { await api(`/posts/${post._id}/publish`, { method: 'POST' }); toast('Published'); notifyPostsChanged(); }
    catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <div className="page-head"><div><h2 style={{ fontSize: 28 }}>All posts</h2><p>Drafts, scheduled and published posts in one place.</p></div></div>
      <div className="tabs" role="tablist">
        {TABS.map(([v, l]) => <button key={v} role="tab" aria-selected={status === v} className={status === v ? 'on' : ''} onClick={() => setStatus(v)}>{l}</button>)}
      </div>
      <div className="card">
        {posts === null ? (
          <div className="skeleton" style={{ height: 220 }} />
        ) : posts.length ? (
          <div className="list">{posts.map((p) => <PostItem key={p._id} post={p} onEdit={(post) => openComposer({ post })} onDelete={remove} onPublish={publish} />)}</div>
        ) : (
          <div className="empty">
            <h3>No posts here yet</h3>
            <p>{status ? 'Nothing matches this filter.' : 'Create a post to get started.'}</p>
            <button className="btn btn-primary" onClick={() => openComposer({})}>Create post</button>
          </div>
        )}
      </div>
    </>
  );
}
