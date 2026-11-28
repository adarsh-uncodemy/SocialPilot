import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Eye, Heart, Percent, CalendarClock } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useComposer, usePostsChanged } from '../context/ComposerContext.jsx';
import { PLATFORMS, fmt } from '../constants.jsx';
import StatCard from '../components/StatCard.jsx';
import PostItem from '../components/PostItem.jsx';

export default function Overview() {
  const { user } = useAuth();
  const { openComposer } = useComposer();
  const [data, setData] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [a, p] = await Promise.all([
        api(`/analytics/summary?days=30&tzOffset=${new Date().getTimezoneOffset()}`),
        api(`/posts?status=scheduled&from=${new Date().toISOString()}`),
      ]);
      setData(a);
      setUpcoming(p.sort((x, y) => new Date(x.scheduledAt) - new Date(y.scheduledAt)).slice(0, 5));
    } catch (e) {
      setError(e.message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  usePostsChanged(load);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  if (error) return <div className="form-error">{error}</div>;
  if (!data) return <div className="skeleton" style={{ height: 420 }} />;

  const t = data.totals;
  const pie = data.byPlatform.map((p) => ({ name: PLATFORMS[p.platform].short, value: p.engagements, color: PLATFORMS[p.platform].color }));

  return (
    <>
      <div className="page-head">
        <div>
          <h2 style={{ fontSize: 28 }}>{greet}, {user.name.split(' ')[0]}</h2>
          <p>{t.scheduled ? `${t.scheduled} posts are lined up to go out.` : 'Nothing is scheduled yet.'} Here is how the last 30 days went.</p>
        </div>
      </div>

      <div className="grid-stats">
        <StatCard icon={Eye} label="Impressions" value={fmt(t.impressions)} change={data.change.impressions} />
        <StatCard icon={Heart} label="Engagements" value={fmt(t.engagements)} change={data.change.engagements} />
        <StatCard icon={Percent} label="Engagement rate" value={t.engagementRate} suffix="%" change={data.change.engagementRate} />
        <StatCard icon={CalendarClock} label="Posts published" value={t.posts} change={data.change.posts} />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Reach and engagement</h3>
          <p className="hint">Daily totals across all connected platforms</p>
          <div className="chart">
            <ResponsiveContainer>
              <AreaChart data={data.timeline} margin={{ left: -18, right: 8, top: 6 }}>
                <defs>
                  <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3354f4" stopOpacity={0.28} /><stop offset="100%" stopColor="#3354f4" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#e1e6f2" />
                <XAxis dataKey="date" tickFormatter={(d) => format(parseISO(d), 'd MMM')} tickLine={false} axisLine={false} minTickGap={36} tick={{ fontSize: 12, fill: '#8089a8' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#8089a8' }} tickFormatter={fmt} />
                <Tooltip labelFormatter={(d) => format(parseISO(d), 'EEE, d MMM')} formatter={(v, n) => [fmt(v), n]} contentStyle={{ borderRadius: 10, border: '1px solid #e1e6f2' }} />
                <Area type="monotone" dataKey="impressions" name="Impressions" stroke="#3354f4" strokeWidth={2.5} fill="url(#gi)" />
                <Area type="monotone" dataKey="engagements" name="Engagements" stroke="#f5a524" strokeWidth={2.5} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="legend"><span><i style={{ background: '#3354f4' }} />Impressions</span><span><i style={{ background: '#f5a524' }} />Engagements</span></div>
        </div>

        <div className="card">
          <h3>Engagement by platform</h3>
          <p className="hint">Where your audience responds</p>
          {pie.length ? (
            <>
              <div className="chart short">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={pie} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
                      {pie.map((p) => <Cell key={p.name} fill={p.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmt(v)} contentStyle={{ borderRadius: 10, border: '1px solid #e1e6f2' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="legend">{pie.map((p) => <span key={p.name}><i style={{ background: p.color }} />{p.name}</span>)}</div>
            </>
          ) : <div className="empty">Publish a post to see platform results.</div>}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div><h3>Up next</h3><p className="hint" style={{ marginBottom: 0 }}>Your next scheduled posts</p></div>
          <Link to="/app/calendar" className="btn btn-ghost btn-sm">Open calendar</Link>
        </div>
        {upcoming.length ? (
          <div className="list" style={{ marginTop: 10 }}>{upcoming.map((p) => <PostItem key={p._id} post={p} onEdit={(post) => openComposer({ post })} />)}</div>
        ) : (
          <div className="empty">
            <h3>Your queue is empty</h3>
            <p>Schedule a post and it will appear here.</p>
            <button className="btn btn-primary" onClick={() => openComposer({})}>Create your first post</button>
          </div>
        )}
      </div>
    </>
  );
}
