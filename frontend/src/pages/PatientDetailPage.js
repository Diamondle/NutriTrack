import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import api from '../utils/api';
import EvaluationBadge from '../components/EvaluationBadge';

const ROUTES = ['ONS', 'TF', 'PN'];

const routeColors = { ONS: 'bg-purple-100 text-purple-700', TF: 'bg-blue-100 text-blue-700', PN: 'bg-orange-100 text-orange-700' };

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-slate-50 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-slate-700">{value || '—'}</span>
    </div>
  );
}

export default function PatientDetailPage() {
  const { patientCode } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [followupForm, setFollowupForm] = useState({ new_weight: '', new_intake: '', nutrition_route: 'ONS' });
  const [submitting, setSubmitting] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [formError, setFormError] = useState('');

  const fetchPatient = async () => {
    try {
      const res = await api.get(`/patients/${patientCode}`);
      setPatient(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPatient(); }, [patientCode]);

  const handleFollowup = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const res = await api.post(`/patients/${patientCode}/followup`, {
        new_weight: parseFloat(followupForm.new_weight),
        new_intake: parseFloat(followupForm.new_intake),
        nutrition_route: followupForm.nutrition_route,
      });
      setEvaluationResult(res.data);
      setFollowupForm({ new_weight: '', new_intake: '', nutrition_route: 'ONS' });
      await fetchPatient();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <svg className="animate-spin w-8 h-8 text-medical-500" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
      </svg>
    </div>
  );

  if (!patient) return (
    <div className="p-8 text-center">
      <p className="text-slate-500">Không tìm thấy bệnh nhân</p>
      <Link to="/search" className="text-medical-600 text-sm mt-2 inline-block">← Quay lại tìm kiếm</Link>
    </div>
  );

  const records = patient.records || [];
  const latest = records[records.length - 1];
  const chartData = records.map((r, i) => ({
    name: `Lần ${r.visit_number}`,
    'Cân nặng (kg)': parseFloat(r.weight),
    'Năng lượng (kcal)': parseFloat(r.intake),
    date: new Date(r.date_created).toLocaleDateString('vi-VN'),
  }));

  // Alert checks
  const weightLossAlert = records.length >= 2 && (() => {
    const prev = records[records.length - 2];
    const loss = ((prev.weight - latest.weight) / prev.weight) * 100;
    return loss > 5 ? loss.toFixed(1) : null;
  })();

  const intakeWarning = latest && patient.height && (() => {
    const est = 25 * (latest.weight || 60);
    const pct = (latest.intake / est) * 100;
    return pct < 60 ? pct.toFixed(0) : null;
  })();

  const evalColors = {
    'Intervention Effective': 'bg-emerald-50 border-emerald-400 text-emerald-800',
    'Intervention Not Effective': 'bg-red-50 border-red-400 text-red-800',
    'Revisit Required': 'bg-amber-50 border-amber-400 text-amber-800',
  };

  return (
    <div className="p-8">
      {/* Back */}
      <Link to="/search" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-medical-600 mb-6 transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Quay lại
      </Link>

      {/* Alerts */}
      {weightLossAlert && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-red-700">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <strong>Cảnh báo sụt cân:</strong> Bệnh nhân sụt {weightLossAlert}% trọng lượng cơ thể — vượt ngưỡng 5%
        </div>
      )}
      {intakeWarning && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-amber-700">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <strong>Cảnh báo năng lượng:</strong> Lượng ăn vào chỉ đạt {intakeWarning}% nhu cầu ước tính — dưới mức 60%
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Info */}
        <div className="col-span-1 space-y-4">
          {/* Patient info */}
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-medical-100 rounded-2xl flex items-center justify-center">
                <span className="font-display font-bold text-medical-700 text-lg">
                  {patient.patient_name?.[0]?.toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="font-display font-bold text-slate-800">{patient.patient_name}</h1>
                <p className="font-mono text-xs text-slate-400">{patient.patient_code}</p>
              </div>
            </div>

            <InfoRow label="Khoa" value={patient.department} />
            <InfoRow label="Chiều cao" value={patient.height ? `${patient.height} cm` : null} />
            <InfoRow label="Tổng lần khám" value={`${records.length} lần`} />
            {latest && (
              <>
                <InfoRow label="Cân nặng hiện tại" value={`${latest.weight} kg`} />
                <InfoRow label="Năng lượng hiện tại" value={`${latest.intake} kcal`} />
                <InfoRow label="Đường dinh dưỡng" value={
                  <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold ${routeColors[latest.nutrition_route] || ''}`}>
                    {latest.nutrition_route}
                  </span>
                } />
              </>
            )}
            {patient.bmi && (
              <InfoRow label="BMI" value={
                <span className={`font-mono font-bold ${parseFloat(patient.bmi) < 18.5 ? 'text-blue-600' : parseFloat(patient.bmi) < 25 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {patient.bmi}
                </span>
              } />
            )}
          </div>

          {/* Follow-up form */}
          <div className="card">
            <h2 className="font-display font-semibold text-slate-700 mb-4">Nhập Theo Dõi Mới</h2>
            <form onSubmit={handleFollowup} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Cân nặng mới (kg)</label>
                <input
                  type="number" step="0.1" min="1" max="300"
                  className="input-field"
                  placeholder="Ví dụ: 54.5"
                  value={followupForm.new_weight}
                  onChange={e => setFollowupForm(f => ({ ...f, new_weight: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Năng lượng vào (kcal)</label>
                <input
                  type="number" step="1" min="0"
                  className="input-field"
                  placeholder="Ví dụ: 1500"
                  value={followupForm.new_intake}
                  onChange={e => setFollowupForm(f => ({ ...f, new_intake: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Đường dinh dưỡng</label>
                <select
                  className="input-field"
                  value={followupForm.nutrition_route}
                  onChange={e => setFollowupForm(f => ({ ...f, nutrition_route: e.target.value }))}
                >
                  {ROUTES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              {formError && (
                <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{formError}</p>
              )}

              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? 'Đang lưu...' : 'Lưu & Đánh giá'}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Charts and records */}
        <div className="col-span-2 space-y-4">
          {/* Evaluation result */}
          {evaluationResult && (
            <div className={`card border-l-4 ${evalColors[evaluationResult.evaluation] || 'bg-slate-50 border-slate-400'}`}>
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-display font-bold text-lg">Kết Quả Đánh Giá Can Thiệp</h3>
                <EvaluationBadge result={evaluationResult.evaluation} />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {evaluationResult.previous && (
                  <div>
                    <p className="text-slate-500 text-xs mb-2 font-medium uppercase tracking-wide">Lần trước</p>
                    <p>Cân nặng: <strong>{evaluationResult.previous.weight} kg</strong></p>
                    <p>Năng lượng: <strong>{evaluationResult.previous.intake} kcal</strong></p>
                  </div>
                )}
                <div>
                  <p className="text-slate-500 text-xs mb-2 font-medium uppercase tracking-wide">Lần này</p>
                  <p>Cân nặng: <strong>{evaluationResult.record.weight} kg</strong></p>
                  <p>Năng lượng: <strong>{evaluationResult.record.intake} kcal</strong></p>
                </div>
              </div>
            </div>
          )}

          {/* Charts */}
          {chartData.length > 1 ? (
            <>
              <div className="card">
                <h2 className="font-display font-semibold text-slate-700 mb-4">Biểu Đồ Cân Nặng</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} unit=" kg" domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                      formatter={(v) => [`${v} kg`, 'Cân nặng']}
                    />
                    <Line type="monotone" dataKey="Cân nặng (kg)" stroke="#2a7a59" strokeWidth={2.5} dot={{ fill: '#2a7a59', r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="card">
                <h2 className="font-display font-semibold text-slate-700 mb-4">Biểu Đồ Năng Lượng</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} unit=" kcal" domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                      formatter={(v) => [`${v} kcal`, 'Năng lượng']}
                    />
                    <Line type="monotone" dataKey="Năng lượng (kcal)" stroke="#3b82f6" strokeWidth={2.5} dot={{ fill: '#3b82f6', r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="card flex items-center justify-center h-32 text-slate-400 text-sm">
              Cần ít nhất 2 lần khám để hiển thị biểu đồ
            </div>
          )}

          {/* Visit history */}
          <div className="card">
            <h2 className="font-display font-semibold text-slate-700 mb-4">Lịch Sử Theo Dõi</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-2 px-3 text-xs text-slate-400 font-medium uppercase">Lần</th>
                    <th className="text-left py-2 px-3 text-xs text-slate-400 font-medium uppercase">Ngày</th>
                    <th className="text-left py-2 px-3 text-xs text-slate-400 font-medium uppercase">Cân nặng</th>
                    <th className="text-left py-2 px-3 text-xs text-slate-400 font-medium uppercase">Năng lượng</th>
                    <th className="text-left py-2 px-3 text-xs text-slate-400 font-medium uppercase">Đường</th>
                    <th className="text-left py-2 px-3 text-xs text-slate-400 font-medium uppercase">Đánh giá</th>
                  </tr>
                </thead>
                <tbody>
                  {[...records].reverse().map((r) => (
                    <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-slate-500">#{r.visit_number}</td>
                      <td className="py-2.5 px-3 text-slate-600 text-xs">
                        {new Date(r.date_created).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-700">{r.weight} kg</td>
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-700">{r.intake} kcal</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold ${routeColors[r.nutrition_route] || ''}`}>
                          {r.nutrition_route}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <EvaluationBadge result={r.evaluation_result} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
