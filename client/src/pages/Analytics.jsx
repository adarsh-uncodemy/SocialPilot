import { useCallback, useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import { Eye, Heart, Percent, FileText } from 'lucide-react';
import { api } from '../api.js';
import { useToast } from '../context/ToastContext.jsx';
import { usePostsChanged } from '../context/ComposerContext.jsx';
import { PLATFORMS, fmt } from '../constants.jsx';
import StatCard from '../components/StatCard.jsx';
import Plats from '../components/Plats.jsx';

const tick = { fontSize: 12, fill: '#8089a8' };
const tip = { borderRadius: 10, border: '1px solid #e1e6f2' };
const hourLabel = (h) => format(new Date(2000, 0, 1, h), 'ha').toLowerCase();

export default function Analytics() {
  const toast = useToast();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    try { setData(await api(`/analytics/summary?days=${days}&tzOffset=${new Date().getTimezoneOffset()}`)); }
    catch (e) { toast(e.message, 'err'); }
  }, [days, toast]);
  useEffect(() => { load(); }, [load]);
  usePostsChanged(load);

  const best = data && [...data.byHour].sort((a, b) => b.avgEngagement - a.avgEngagement)[0];
  const platData = data?.byPlatform.map((p) => ({ ...p, name: PLATFORMS[p.platform].short, color: PLATFORMS[p.platform].color }));

  return (
    <>
      <div className="page-head">
        <div><h2 style={{ fontSize: 28 }}>Engagement analytics</h2><p>See what works, then schedule more of it.</p></div>
        <div className="seg" role="group" aria-label="Date range">
          {[7, 30, 90].map((d) => <button key={d} className={days === d ? 'on' : ''} onClick={() => setDays(d)}>{d} days</button>)}
        </div>
      </div>

      {!data ? <div className="skeleton" style={{ height: 420 }} /> : (
        <>
          <div className="grid-stats">
            <StatCard icon={Eye} label="Impressions" value={fmt(data.totals.impressions)} change={data.change.impressions} />
            <StatCard icon={Heart} label="Engagements" value={fmt(data.totals.engagements)} change={data.change.engagements} />
            <StatCard icon={Percent} label="Engagement rate" value={data.totals.engagementRate} suffix="%" change={data.change.engagementRate} />
            <StatCard icon={FileText} label="Posts published" value={data.totals.posts} change={data.change.posts} />
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3>Performance over time</h3>
            <p className="hint">Impressions and engagements per day</p>
            <div className="chart">
              <ResponsiveContainer>
                <LineChart data={data.timeline} margin={{ left: -18, right: 8, top: 6 }}>
                  <CartesianGrid vertical={false} stroke="#e1e6f2" />
                  <XAxis dataKey="date" tickFormatter={(d) => format(parseISO(d), 'd MMM')} tickLine={false} axisLine={false} minTickGap={36} tick={tick} />
                  <YAxis tickLine={false} axisLine={false} tick={tick} tickFormatter={fmt} />
                  <Tooltip labelFormatter={(d) => format(parseISO(d), 'EEE, d MMM')} formatter={(v, n) => [fmt(v), n]} contentStyle={tip} />
                  <Line type="monotone" dataKey="impressions" name="Impressions" stroke="#3354f4" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="engagements" name="Engagements" stroke="#f5a524" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="legend"><span><i style={{ background: '#3354f4' }} />Impressions</span><span><i style={{ background: '#f5a524' }} />Engagements</span></div>
          </div>

          <div className="grid-eq">
            <div className="card">
              <h3>By platform</h3>
              <p className="hint">Engagements per network</p>
              <div className="chart short">
                <ResponsiveContainer>
                  <BarChart data={platData} margin={{ left: -18, right: 8 }}>
                    <CartesianGrid vertical={false} stroke="#e1e6f2" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={tick} />
                    <YAxis tickLine={false} axisLine={false} tick={tick} tickFormatter={fmt} />
                    <Tooltip formatter={(v) => fmt(v)} cursor={{ fill: '#f4f6fb' }} contentStyle={tip} />
                    <Bar dataKey="engagements" name="Engagements" radius={[8, 8, 0, 0]}>{platData.map((p) => <Cell key={p.platform} fill={p.color} />)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card">
              <h3>Best time to post</h3>
              <p className="hint">{best?.avgEngagement ? `Posts at ${hourLabel(best.hour)} earn the most engagement on average.` : 'Publish a few posts to see your best hours.'}</p>
              <div className="chart short">
                <ResponsiveContainer>
                  <BarChart data={data.byHour} margin={{ left: -18, right: 8 }}>
                    <CartesianGrid vertical={false} stroke="#e1e6f2" />
                    <XAxis dataKey="hour" tickFormatter={hourLabel} interval={3} tickLine={false} axisLine={false} tick={tick} />
                    <YAxis tickLine={false} axisLine={false} tick={tick} />
                    <Tooltip labelFormatter={hourLabel} formatter={(v) => [v, 'Avg engagements']} cursor={{ fill: '#f4f6fb' }} contentStyle={tip} />
                    <Bar dataKey="avgEngagement" fill="#3354f4" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Top posts</h3>
            <p className="hint">Ranked by total engagements</p>
            {data.topPosts.length ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Post</th><th>Platforms</th><th>Published</th><th>Impressions</th><th>Engagements</th></tr></thead>
                  <tbody>
                    {data.topPosts.map((p) => (
                      <tr key={p._id}>
                        <td className="trunc">{p.content}</td>
                        <td><Plats ids={p.platforms} size={22} /></td>
                        <td>{format(new Date(p.publishedAt), 'd MMM, h:mm a')}</td>
                        <td>{fmt(p.impressions)}</td>
                        <td><b>{fmt(p.engagements)}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="empty">No published posts in this period.</div>}
          </div>
        </>
      )}
    </>
  );
}
