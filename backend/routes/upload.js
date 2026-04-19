const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const supabase = require('../db/supabase');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const REQUIRED = ['patient_name', 'patient_code', 'department', 'weight', 'height', 'nutrition_route', 'intake'];
const VALID_ROUTES = ['ONS', 'TF', 'PN'];

router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Chưa chọn file' });
  try {
    const wb = XLSX.read(req.file.buffer, { type: 'buffer' });
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: null });
    if (!rows.length) return res.status(400).json({ error: 'File Excel trống' });
    const headers = Object.keys(rows[0]).map(h => h.trim().toLowerCase());
    const missing = REQUIRED.filter(c => !headers.includes(c));
    if (missing.length) return res.status(400).json({ error: `Thiếu cột: ${missing.join(', ')}` });

    const results = { created: 0, updated: 0, errors: [] };
    for (let i = 0; i < rows.length; i++) {
      const n = {};
      for (const k of Object.keys(rows[i])) n[k.trim().toLowerCase()] = rows[i][k];
      const { patient_name, patient_code, department, weight, height, nutrition_route, intake } = n;

      const errs = [];
      if (!patient_code) errs.push('patient_code trống');
      if (isNaN(parseFloat(weight))) errs.push('weight phải là số');
      if (isNaN(parseFloat(height))) errs.push('height phải là số');
      if (isNaN(parseFloat(intake))) errs.push('intake phải là số');
      if (!VALID_ROUTES.includes(String(nutrition_route || '').trim().toUpperCase())) errs.push('nutrition_route phải là ONS/TF/PN');
      if (errs.length) { results.errors.push({ row: i + 2, patient_code, errors: errs }); continue; }

      const code = String(patient_code).trim();
      const route = String(nutrition_route).trim().toUpperCase();

      const { data: existing } = await supabase.from('patients').select('patient_code').eq('patient_code', code).single();
      if (!existing) {
        await supabase.from('patients').insert({ patient_code: code, patient_name: String(patient_name).trim(), department: String(department || '').trim(), height: parseFloat(height) });
        await supabase.from('nutrition_records').insert({ patient_code: code, weight: parseFloat(weight), nutrition_route: route, intake: parseFloat(intake), visit_number: 1 });
        results.created++;
      } else {
        const { data: last } = await supabase.from('nutrition_records').select('visit_number').eq('patient_code', code).order('visit_number', { ascending: false }).limit(1);
        const next = last?.[0] ? last[0].visit_number + 1 : 1;
        await supabase.from('nutrition_records').insert({ patient_code: code, weight: parseFloat(weight), nutrition_route: route, intake: parseFloat(intake), visit_number: next });
        await supabase.from('patients').update({ patient_name: String(patient_name).trim(), department: String(department || '').trim(), height: parseFloat(height) }).eq('patient_code', code);
        results.updated++;
      }
    }
    res.json({ message: 'Upload hoàn tất', total_rows: rows.length, ...results });
  } catch (err) { res.status(500).json({ error: err.message || 'Upload thất bại' }); }
});

module.exports = router;
