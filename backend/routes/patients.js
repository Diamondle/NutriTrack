const express = require('express');
const supabase = require('../db/supabase');
const router = express.Router();

function evaluateIntervention(newWeight, newIntake, prevWeight, prevIntake) {
  if (newWeight > prevWeight && newIntake > prevIntake) return 'Intervention Effective';
  if (newWeight < prevWeight && newIntake < prevIntake) return 'Intervention Not Effective';
  return 'Revisit Required';
}

router.get('/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Nhập từ khoá tìm kiếm' });
  try {
    const { data: patients, error } = await supabase
      .from('patients').select('*')
      .or(`patient_code.ilike.%${q}%,patient_name.ilike.%${q}%`)
      .limit(20);
    if (error) throw error;

    const result = await Promise.all(patients.map(async (p) => {
      const { data: records } = await supabase
        .from('nutrition_records').select('weight,intake,nutrition_route,visit_number')
        .eq('patient_code', p.patient_code)
        .order('visit_number', { ascending: false }).limit(1);
      const r = records?.[0] || {};
      return { ...p, latest_weight: r.weight, latest_intake: r.intake, nutrition_route: r.nutrition_route, total_visits: r.visit_number };
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ error: 'Lỗi server' }); }
});

router.get('/:patient_code', async (req, res) => {
  const { patient_code } = req.params;
  try {
    const { data: patient, error } = await supabase
      .from('patients').select('*').eq('patient_code', patient_code).single();
    if (error || !patient) return res.status(404).json({ error: 'Không tìm thấy bệnh nhân' });
    const { data: records } = await supabase
      .from('nutrition_records').select('*').eq('patient_code', patient_code)
      .order('visit_number', { ascending: true });
    let bmi = null;
    if (records?.length && patient.height)
      bmi = (records[records.length - 1].weight / Math.pow(patient.height / 100, 2)).toFixed(1);
    res.json({ ...patient, records: records || [], bmi });
  } catch (err) { res.status(500).json({ error: 'Lỗi server' }); }
});

router.post('/:patient_code/followup', async (req, res) => {
  const { patient_code } = req.params;
  const { new_weight, new_intake, nutrition_route } = req.body;
  if (!new_weight || !new_intake) return res.status(400).json({ error: 'Thiếu cân nặng hoặc năng lượng' });
  if (!['ONS', 'TF', 'PN'].includes(nutrition_route)) return res.status(400).json({ error: 'Đường dinh dưỡng không hợp lệ' });
  try {
    const { data: patient, error } = await supabase
      .from('patients').select('*').eq('patient_code', patient_code).single();
    if (error || !patient) return res.status(404).json({ error: 'Không tìm thấy bệnh nhân' });

    const { data: prev } = await supabase
      .from('nutrition_records').select('*').eq('patient_code', patient_code)
      .order('visit_number', { ascending: false }).limit(1);
    const prevRecord = prev?.[0] || null;
    let visit_number = 1, evaluation = null;
    if (prevRecord) {
      visit_number = prevRecord.visit_number + 1;
      evaluation = evaluateIntervention(parseFloat(new_weight), parseFloat(new_intake), parseFloat(prevRecord.weight), parseFloat(prevRecord.intake));
    }

    const { data: record, error: re } = await supabase
      .from('nutrition_records')
      .insert({ patient_code, weight: new_weight, nutrition_route, intake: new_intake, visit_number, evaluation_result: evaluation })
      .select().single();
    if (re) throw re;
    res.json({ record, evaluation, previous: prevRecord, patient });
  } catch (err) { res.status(500).json({ error: 'Lỗi server' }); }
});

module.exports = router;
