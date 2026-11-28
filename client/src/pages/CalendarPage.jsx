import { useCallback, useEffect, useMemo, useState } from 'react';
import { addHours, addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, setHours, setMinutes, startOfHour, startOfMonth, startOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { api } from '../api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useComposer, usePostsChanged, notifyPostsChanged } from '../context/ComposerContext.jsx';
import { PLATFORMS } from '../constants.jsx';
import PostItem from '../components/PostItem.jsx';
import "./CalendarPage.css"
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const key = (d) => format(d, 'yyyy-MM-dd');

export default function CalendarPage() {
  const toast = useToast();
  const { openComposer } = useComposer();
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [selected, setSelected] = useState(new Date());
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const days = useMemo(
    () => eachDayOfInterval({ start: startOfWeek(month, { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) }),
    [month]
  );

  const load = useCallback(async () => {
    try {
      const q = `from=${days[0].toISOString()}&to=${endOfWeek(endOfMonth(month), { weekStartsOn: 1 }).toISOString()}`;
      setPosts(await api(`/posts?${q}`));
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      setLoading(false);
    }
  }, [days, month, toast]);
  useEffect(() => { load(); }, [load]);
  usePostsChanged(load);

  const byDay = useMemo(() => {
    const m = {};
    posts.forEach((p) => p.scheduledAt && (m[key(new Date(p.scheduledAt))] ||= []).push(p));
    Object.values(m).forEach((l) => l.sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)));
    return m;
  }, [posts]);

  const dayPosts = byDay[key(selected)] || [];

  const newPost = () => {
    let d = setMinutes(setHours(selected, 10), 0);
    if (d < new Date()) d = startOfHour(addHours(new Date(), 1));
    openComposer({ defaultDate: d });
  };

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
  <div className="cal-layout">
    {/* Calendar */}
    <div className="card calendar-card">
      <div className="cal-head">
        <h2>{format(month, 'MMMM yyyy')}</h2>

        <div className="cal-actions">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setMonth(startOfMonth(new Date()));
              setSelected(new Date());
            }}
          >
            Today
          </button>

          <button
            className="icon-btn btn-ghost"
            aria-label="Previous month"
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeft size={20} />
          </button>

          <button
            className="icon-btn btn-ghost"
            aria-label="Next month"
            onClick={() => setMonth(addMonths(month, 1))}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div
        className="cal-grid"
        style={loading ? { opacity: 0.6 } : undefined}
      >
        {DOW.map((d) => (
          <div key={d} className="cal-dow">
            {d}
          </div>
        ))}

        {days.map((d) => {
          const list = byDay[key(d)] || [];

          const cls = [
            'cal-day',
            !isSameMonth(d, month) && 'out',
            isToday(d) && 'today',
            isSameDay(d, selected) && 'sel'
          ].filter(Boolean).join(' ');

          return (
            <button
              key={d.toISOString()}
              className={cls}
              onClick={() => setSelected(d)}
              aria-label={`${format(d, 'EEEE d MMMM')}, ${list.length} posts`}
            >
              <span className="num">
                {format(d, 'd')}
              </span>

              {list.slice(0, 2).map((p) => (
                <span
                  key={p._id}
                  className={`chip ${p.status}`}
                >
                  <span
                    className="chip-time"
                    style={{
                      color:
                        PLATFORMS[p.platforms[0]]?.color ||
                        'var(--ink-3)',
                      fontWeight: 700
                    }}
                  >
                    {format(
                      new Date(p.scheduledAt),
                      'h:mma'
                    ).toLowerCase()}
                  </span>

                  <span className="chip-content">
                    {p.content}
                  </span>
                </span>
              ))}

              {list.length > 2 && (
                <span className="more">
                  +{list.length - 2} more
                </span>
              )}

              {list.length > 0 && (
                <span className="dots">
                  {list.slice(0, 4).map((p) => (
                    <i
                      key={p._id}
                      className={p.status}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="legend">
        <span><i style={{ background: 'var(--amber)' }} />Scheduled</span>
        <span><i style={{ background: 'var(--mint)' }} />Published</span>
        <span><i style={{ background: 'var(--ink-3)' }} />Draft</span>
        <span><i style={{ background: 'var(--rose)' }} />Failed</span>
      </div>
    </div>

    {/* Selected Day Posts */}
    <div className="card selected-day-card">
      <div className="selected-head">
        <div>
          <h3>{format(selected, 'EEEE')}</h3>
          <p className="hint">
            {format(selected, 'd MMMM yyyy')}
          </p>
        </div>

        <button
          className="btn btn-primary btn-sm add-post-btn"
          onClick={newPost}
        >
          <Plus size={16} />
          Add post
        </button>
      </div>

      {dayPosts.length ? (
        <div className="list">
          {dayPosts.map((p) => (
            <PostItem
              key={p._id}
              post={p}
              onEdit={(post) => openComposer({ post })}
              onDelete={remove}
              onPublish={publish}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>Nothing planned</h3>
          <p>Add a post to fill this day.</p>
        </div>
      )}
    </div>
  </div>
);

}
