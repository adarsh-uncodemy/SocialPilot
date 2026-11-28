import { format } from 'date-fns';
import { Pencil, Trash2, Send, Eye, Heart } from 'lucide-react';
import Plats from './Plats.jsx';
import { STATUS_LABEL, fmt } from '../constants.jsx';

const sum = (post, k) => (post.metrics || []).reduce((s, m) => s + (m[k] || 0), 0);

export default function PostItem({ post, onEdit, onDelete, onPublish }) {
  const date = post.scheduledAt ? new Date(post.scheduledAt) : null;
  const editable = !['published', 'publishing'].includes(post.status);
  const eng = sum(post, 'likes') + sum(post, 'comments') + sum(post, 'shares') + sum(post, 'clicks');
  return (
    <div className="item">
      <div className="when">
        {date ? (
          <>
            <b>{format(date, 'd')}</b>
            <small>{format(date, 'MMM')}</small>
          </>
        ) : (
          <small>No date</small>
        )}
      </div>
      <div className="body">
        <p>{post.content}</p>
        <div className="meta">
          <Plats ids={post.platforms} size={22} />
          <span className={`pill ${post.status}`}>{STATUS_LABEL[post.status]}</span>
          {date && <span>{format(date, 'h:mm a')}</span>}
          {post.status === 'published' && (
            <>
              <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}><Eye size={14} />{fmt(sum(post, 'impressions'))}</span>
              <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}><Heart size={14} />{fmt(eng)}</span>
            </>
          )}
          {post.status === 'failed' && post.error && <span>{post.error}</span>}
        </div>
      </div>
      {(onEdit || onDelete || onPublish) && (
        <div className="actions">
          {onPublish && post.status !== 'published' && post.platforms.length > 0 && (
            <button className="icon-btn" aria-label="Publish now" title="Publish now" onClick={() => onPublish(post)}><Send size={18} /></button>
          )}
          {onEdit && editable && (
            <button className="icon-btn" aria-label="Edit post" title="Edit" onClick={() => onEdit(post)}><Pencil size={18} /></button>
          )}
          {onDelete && (
            <button className="icon-btn btn-danger" aria-label="Delete post" title="Delete" onClick={() => onDelete(post)}><Trash2 size={18} /></button>
          )}
        </div>
      )}
    </div>
  );
}
