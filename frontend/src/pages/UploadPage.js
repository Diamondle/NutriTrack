import { useState, useRef } from 'react';
import api from '../utils/api';

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    const ext = f.name.toLowerCase().slice(f.name.lastIndexOf('.'));
    if (!['.xlsx', '.xls'].includes(ext)) {
      setError('Chỉ chấp nhận file .xlsx hoặc .xls');
      return;
    }
    setFile(f);
    setError('');
    setResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Upload thất bại. Vui lòng thử lại.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-slate-800">Tải Dữ Liệu Excel</h1>
        <p className="text-slate-500 text-sm mt-1">Upload file Excel chứa dữ liệu theo dõi dinh dưỡng bệnh nhân</p>
      </div>

      {/* Format guide */}
      <div className="card mb-6">
        <h2 className="font-display font-semibold text-slate-700 mb-3 text-sm">Định dạng file yêu cầu</h2>
        <div className="overflow-x-auto">
          <table className="text-xs w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['patient_name', 'patient_code', 'department', 'weight', 'height', 'nutrition_route', 'intake'].map(col => (
                  <th key={col} className="text-left py-2 px-3 font-mono text-medical-700 bg-medical-50 first:rounded-l last:rounded-r">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-2 px-3 text-slate-600">Nguyễn Văn A</td>
                <td className="py-2 px-3 font-mono text-slate-600">BN001</td>
                <td className="py-2 px-3 text-slate-600">Tiêu hoá</td>
                <td className="py-2 px-3 font-mono text-slate-600">52</td>
                <td className="py-2 px-3 font-mono text-slate-600">165</td>
                <td className="py-2 px-3 font-mono text-slate-600">ONS</td>
                <td className="py-2 px-3 font-mono text-slate-600">1200</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-400 mt-3">
          <strong>nutrition_route</strong> chỉ chấp nhận: <span className="font-mono bg-slate-100 px-1 rounded">ONS</span>, <span className="font-mono bg-slate-100 px-1 rounded">TF</span>, <span className="font-mono bg-slate-100 px-1 rounded">PN</span>
        </p>
      </div>

      {/* Upload area */}
      <div className="card mb-4">
        <div
          className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer
            ${dragOver ? 'border-medical-400 bg-medical-50' : 'border-slate-200 hover:border-medical-300 hover:bg-slate-50'}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={e => handleFile(e.target.files[0])}
          />
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          {file ? (
            <div>
              <p className="font-medium text-medical-700">{file.name}</p>
              <p className="text-slate-400 text-sm mt-1">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          ) : (
            <div>
              <p className="font-medium text-slate-600">Kéo thả file vào đây</p>
              <p className="text-slate-400 text-sm mt-1">hoặc click để chọn file .xlsx / .xls</p>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {file && (
          <div className="mt-4 flex gap-3">
            <button onClick={handleUpload} className="btn-primary flex items-center gap-2" disabled={uploading}>
              {uploading && (
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              )}
              {uploading ? 'Đang xử lý...' : 'Tải lên & Xử lý'}
            </button>
            <button onClick={() => { setFile(null); setError(''); }} className="btn-secondary">
              Huỷ
            </button>
          </div>
        )}
      </div>

      {/* Result */}
      {result && (
        <div className="card border-l-4 border-medical-500">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-slate-800">Upload thành công!</p>
              <p className="text-sm text-slate-500">{result.total_rows} dòng được xử lý</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-emerald-50 rounded-xl p-4 text-center">
              <p className="font-display text-2xl font-bold text-emerald-700">{result.created}</p>
              <p className="text-xs text-emerald-600 mt-1">Bệnh nhân mới</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <p className="font-display text-2xl font-bold text-blue-700">{result.updated}</p>
              <p className="text-xs text-blue-600 mt-1">Lần tái khám</p>
            </div>
            <div className="bg-red-50 rounded-xl p-4 text-center">
              <p className="font-display text-2xl font-bold text-red-700">{result.errors?.length || 0}</p>
              <p className="text-xs text-red-600 mt-1">Lỗi dữ liệu</p>
            </div>
          </div>

          {result.errors?.length > 0 && (
            <div>
              <p className="text-sm font-medium text-slate-700 mb-2">Chi tiết lỗi:</p>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {result.errors.map((err, i) => (
                  <div key={i} className="text-xs bg-red-50 text-red-700 rounded-lg px-3 py-2">
                    <span className="font-medium">Dòng {err.row}</span>
                    {err.patient_code && <span className="text-red-500"> ({err.patient_code})</span>}: {err.errors.join(', ')}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
