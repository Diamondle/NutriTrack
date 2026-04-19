const express = require('express');
const supabase = require('../db/supabase');
const router = express.Router();

router.get('/stats', async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const [{ data: todayRecs }, { data: allPatients }] = await Promise.all([
      supabase.from('nutrition_records').select('patient_code,evaluation_result').gte('date_created', today.toISOString()),
      supabase.from('patients').select('department'),
    ]);

    const monitored_today = new Set((todayRecs || []).map(r => r.patient_code)).size;
    const em = {};
    (todayRecs || []).filter(r => r.evaluation_result).forEach(r => {
      em[r.evaluation_result] = (em[r.evaluation_result] || 0) + 1;
    });

    const deptMap = {};
    (allPatients || []).forEach(p => { deptMap[p.department] = (deptMap[p.department] || 0) + 1; });
    const departments = Object.entries(deptMap)
      .map(([department, patient_count]) => ({ department, patient_count }))
      .sort((a, b) => b.patient_count - a.patient_count).slice(0, 8);

    res.json({
      monitored_today,
      effective: em['Intervention Effective'] || 0,
      not_effective: em['Intervention Not Effective'] || 0,
      revisit_required: em['Revisit Required'] || 0,
      total_patients: allPatients?.length || 0,
      departments,
    });
  } catch (err) { res.status(500).json({ error: 'Lỗi server' }); }
});

router.get('/recent', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('nutrition_records')
      .select('*, patients(patient_name, department)')
      .order('date_created', { ascending: false }).limit(10);
    if (error) throw error;
    const result = (data || []).map(r => ({
      ...r, patient_name: r.patients?.patient_name, department: r.patients?.department,
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ error: 'Lỗi server' }); }
});

module.exports = router;
