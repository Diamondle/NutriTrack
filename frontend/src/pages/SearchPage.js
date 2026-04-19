import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import EvaluationBadge from '../components/EvaluationBadge';

function routeBadge(route) {
  const colors = { ONS: 'bg-purple-100 text-purple-700', TF: 'bg-blue-100 text-blue-700', PN: 'bg-orange-100 text-orange-700' };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-mono font-semibold ${colors[route] || 'bg-slate-100 text-slate-600'}`}>
      {route}
    </span>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await api.get('/patients/search', { params: { q: query.trim() } });
      setResults(res.data);
      setSearched(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calcBMI = (weight, height) => {
    if (!weight || !height) return null;
    return (weight / Math.pow(height / 100, 2)).toFixed(1);
  };

  const bmiStatus = (bmi) => {
    if (!bmi) return null;
    const v = parseFloat(bmi);
    if (v < 18.5) return { label: 'Thiếu cân', cls: 'text-blue-600' };
    if (v < 25) return { label: 'Bình thường', cls: 'text-emerald-600' };
    if (v < 30) return { label: 'Thừa cân', cls: 'text-amber-600' };
    return { label: 'Béo phì', cls: 'text-red-600' };
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-slate-800">Tìm Kiếm Bệnh Nhân</h1>
        <p className="text-slate-500 text-sm mt-1">Tìm theo mã bệnh nhân hoặc tên</p>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-8 max-w-xl">
        <input
          type="text"
          className="input-field flex-1"
          placeholder="Nhập mã bệnh nhân (BN001) hoặc tên..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          autoFocus
        />
        <button type="submit" className="btn-primary flex items-center gap-2 whitespace-nowrap" disabled={loading}>
          {loading ? (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
          Tìm kiếm
        </button>
      </form>

      {/* Results */}
      {searched && results.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-medium">Không tìm thấy bệnh nhân</p>
          <p className="text-sm mt-1">Thử tìm với mã hoặc tên khác</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">{results.length} kết quả</p>
          {results.map(p => {
            const bmi = calcBMI(p.latest_weight, p.height);
            const bmiInfo = bmiStatus(bmi);
            return (
              <Link
                key={p.patient_code}
                to={`/patients/${p.patient_code}`}
                className="card block hover:shadow-md hover:border-medical-200 transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-medical-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-medical-700 font-bold text-sm">
                        {p.patient_name?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-800 group-hover:text-medical-700 transition-colors">
                          {p.patient_name}
                        </p>
                        <span className="font-mono text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                          {p.patient_code}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-0.5">{p.department}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-sm flex-shrink-0">
                    <div className="text-right">
                      <p className="text-slate-400 text-xs">Cân nặng</p>
                      <p className="font-mono font-semibold text-slate-700">{p.latest_weight ? `${p.latest_weight} kg` : '—'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs">Năng lượng</p>
                      <p className="font-mono font-semibold text-slate-700">{p.latest_intake ? `${p.latest_intake} kcal` : '—'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs">BMI</p>
                      <p className={`font-mono font-semibold ${bmiInfo?.cls || 'text-slate-700'}`}>{bmi || '—'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs">Đường</p>
                      {p.nutrition_route ? routeBadge(p.nutrition_route) : <span className="text-slate-400">—</span>}
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs">Lần KT</p>
                      <p className="font-mono font-semibold text-slate-700">{p.total_visits || 0}</p>
                    </div>
                    <svg className="w-5 h-5 text-slate-300 group-hover:text-medical-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
