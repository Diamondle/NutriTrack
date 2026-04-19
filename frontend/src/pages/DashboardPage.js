import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import EvaluationBadge from '../components/EvaluationBadge';

function StatCard({ label, value, color, icon, sub }) {
  return (
    <div className="card flex items-start gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-slate-500 text-sm">{label}</p>
        <p className="font-display text-3xl font-bold text-slate-800 mt-0.5">{value ?? '—'}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/recent'),
    ]).then(([s, r]) => {
      setStats(s.data);
      setRecent(r.data);
    }).finally(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-slate-800">Tổng Quan Hôm Nay</h1>
        <p className="text-slate-500 text-sm mt-1 capitalize">{today}</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <svg className="animate-spin w-8 h-8 text-medical-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      ) : (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Bệnh nhân hôm nay"
              value={stats?.monitored_today}
              color="bg-blue-100"
              sub={`Tổng: ${stats?.total_patients} bệnh nhân`}
              icon={<svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
            />
            <StatCard
              label="Can thiệp hiệu quả"
              value={stats?.effective}
              color="bg-emerald-100"
              icon={<svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            <StatCard
              label="Không hiệu quả"
              value={stats?.not_effective}
              color="bg-red-100"
              icon={<svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            <StatCard
              label="Cần tái khám"
              value={stats?.revisit_required}
              color="bg-amber-100"
              icon={<svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
            />
          </div>

          {/* Departments */}
          {stats?.departments?.length > 0 && (
            <div className="card mb-6">
              <h2 className="font-display font-semibold text-slate-700 mb-4">Phân Bổ Theo Khoa</h2>
              <div className="space-y-2">
                {stats.departments.map(d => (
                  <div key={d.department} className="flex items-center gap-3">
                    <span className="text-sm text-slate-600 w-48 truncate">{d.department || 'Không rõ'}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-medical-500 h-2 rounded-full"
                        style={{ width: `${Math.min(100, (d.patient_count / (stats?.total_patients || 1)) * 100)}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-slate-700 w-8 text-right">{d.patient_count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent activity */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-slate-700">Hoạt Động Gần Đây</h2>
              <Link to="/search" className="text-sm text-medical-600 hover:text-medical-700 font-medium">
                Xem tất cả →
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">Chưa có dữ liệu hôm nay</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left py-2 px-3 text-slate-500 font-medium text-xs uppercase">Bệnh nhân</th>
                      <th className="text-left py-2 px-3 text-slate-500 font-medium text-xs uppercase">Khoa</th>
                      <th className="text-left py-2 px-3 text-slate-500 font-medium text-xs uppercase">Cân nặng</th>
                      <th className="text-left py-2 px-3 text-slate-500 font-medium text-xs uppercase">Năng lượng</th>
                      <th className="text-left py-2 px-3 text-slate-500 font-medium text-xs uppercase">Đánh giá</th>
                      <th className="text-left py-2 px-3 text-slate-500 font-medium text-xs uppercase">Lần KT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((r, i) => (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3">
                          <Link to={`/patients/${r.patient_code}`} className="text-medical-600 hover:underline font-medium">
                            {r.patient_name}
                          </Link>
                          <p className="text-slate-400 text-xs font-mono">{r.patient_code}</p>
                        </td>
                        <td className="py-3 px-3 text-slate-600">{r.department}</td>
                        <td className="py-3 px-3 font-mono text-slate-700">{r.weight} kg</td>
                        <td className="py-3 px-3 font-mono text-slate-700">{r.intake} kcal</td>
                        <td className="py-3 px-3"><EvaluationBadge result={r.evaluation_result} /></td>
                        <td className="py-3 px-3 text-slate-500">#{r.visit_number}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
