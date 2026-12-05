/* NurseShift lab, ECG and imaging results. Loaded after the case files and attached to each case by id.
   All results are fictional teaching values and need faculty review (see CASE-REVIEW.md).
   Units: SI as used in Saudi hospitals, except glucose in mg/dL (as in the observations) and blood gases in mmHg.
   Reference ranges are approximate adult values unless stated, and vary between laboratories.

   results[]: shown in the Assess step.
     { id, kind: 'lab' | 'ecg' | 'img', name, time, rows: [[test, value, unit, ref, flag?]], report, note, evidence: [codes], after, pending }
     after: n = available once the student has taken n sets of observations. pending: text for a result that is not back yet.
     A flag is worked out from the reference range; give one only for a result that is not a number ('A' = abnormal).
   labs[] (sim.labs): tests the student can repeat during the Respond step. Each value follows the patient's state:
     rows: [test, unit, ref, [better, now, worse, critical], decimals]. Not scored; they show how the patient responds.
   reports{}: a result that appears when the student does a Respond action (e.g. the 12-lead ECG). */
(function () {
  'use strict';
  const C = window.NS_CASES;
  function add(id, o) {
    const c = C.find(x => x.id === id); if (!c) throw new Error('no case ' + id);
    Object.assign(c.evidence, o.evidence || {});
    c.results = o.results || [];
    Object.keys(o.links || {}).forEach(d => { c.diagnoses.find(x => x.id === d).links.push(...o.links[d]); });
    if (o.labs) c.sim.labs = o.labs;
    Object.keys(o.reports || {}).forEach(a => { c.sim.actions.find(x => x.id === a).report = o.reports[a]; });
  }
  const ABG = 'Arterial blood gas';

  add('noora', {
    evidence: {
      labCxr: 'Admission chest X-ray: right lower lobe consolidation',
      labRenal: 'Morning sodium, potassium, urea and creatinine within normal range',
    },
    links: { gas: ['labCxr'] },
    results: [
      { id: 'fbc', kind: 'lab', name: 'Full blood count and CRP', time: 'Today 06:00', rows: [
        ['White cell count', '14.6', '×10⁹/L', '4.0–11.0'], ['Neutrophils', '12.1', '×10⁹/L', '2.0–7.5'],
        ['Haemoglobin', '128', 'g/L', '120–155'], ['Platelets', '262', '×10⁹/L', '150–400'], ['C-reactive protein', '148', 'mg/L', '0–5']],
        note: 'Raised markers fit the known pneumonia. They describe the cause, not the current breathing problem.' },
      { id: 'renal', kind: 'lab', name: 'Kidney function and electrolytes', time: 'Today 06:00', rows: [
        ['Sodium', '137', 'mmol/L', '135–145'], ['Potassium', '4.2', 'mmol/L', '3.5–5.1'], ['Urea', '5.8', 'mmol/L', '2.5–7.8'],
        ['Creatinine', '78', 'µmol/L', '45–90'], ['Glucose (random)', '118', 'mg/dL', '70–140']], evidence: ['labRenal'] },
      { id: 'cxr', kind: 'img', name: 'Chest X-ray (admission)', time: 'Day 1 · 15:20',
        report: 'Right lower lobe consolidation with air bronchograms. No pleural effusion. Heart size normal. No previous film for comparison.', evidence: ['labCxr'] },
    ],
    labs: [
      { id: 'abg', name: ABG, label: 'Ask for an arterial blood gas', min: 3, note: 'Taken by the doctor at the bedside. Values reflect any oxygen she is receiving at the time.', rows: [
        ['pH', '', '7.35–7.45', [7.43, 7.47, 7.40, 7.29], 2], ['PaCO₂', 'mmHg', '35–45', [37, 32, 40, 52], 0],
        ['PaO₂', 'mmHg', '80–100', [82, 56, 50, 44], 0], ['HCO₃⁻', 'mmol/L', '22–26', [24, 23, 23, 22], 0],
        ['Lactate', 'mmol/L', '0.5–2.0', [1.2, 1.6, 2.4, 3.6], 1]] },
    ],
  });

  add('lulwa', {
    evidence: { labHb: 'Recovery haemoglobin 116 g/L, from 128 g/L before surgery' },
    results: [
      { id: 'fbc', kind: 'lab', name: 'Full blood count (recovery)', time: '12:15', rows: [
        ['Haemoglobin', '116', 'g/L', '120–155'], ['White cell count', '9.8', '×10⁹/L', '4.0–11.0'], ['Platelets', '241', '×10⁹/L', '150–400']],
        note: 'Pre-operative haemoglobin 128 g/L. A small fall is expected after abdominal surgery.', evidence: ['labHb'] },
      { id: 'renal', kind: 'lab', name: 'Kidney function and glucose (recovery)', time: '12:15', rows: [
        ['Sodium', '139', 'mmol/L', '135–145'], ['Potassium', '4.0', 'mmol/L', '3.5–5.1'], ['Creatinine', '66', 'µmol/L', '45–90'],
        ['Glucose (random)', '128', 'mg/dL', '70–140']] },
    ],
    labs: [
      { id: 'abg', name: ABG, label: 'Ask for an arterial blood gas', min: 3, note: 'Taken by the doctor at the bedside. A rising PaCO₂ shows how well she is ventilating.', rows: [
        ['pH', '', '7.35–7.45', [7.40, 7.31, 7.24, 7.14], 2], ['PaCO₂', 'mmHg', '35–45', [41, 55, 66, 82], 0],
        ['PaO₂', 'mmHg', '80–100', [84, 64, 55, 45], 0], ['HCO₃⁻', 'mmol/L', '22–26', [25, 26, 27, 27], 0],
        ['Lactate', 'mmol/L', '0.5–2.0', [1.0, 1.2, 1.4, 2.2], 1]] },
    ],
  });

  add('mariam', {
    evidence: {
      labRenal: 'On furosemide: sodium 133, potassium 3.3 mmol/L; urea and creatinine up from her baseline',
      labEcg: 'Admission ECG: sinus rhythm, no arrhythmia',
    },
    links: { volume: ['labRenal'] },
    results: [
      { id: 'renal', kind: 'lab', name: 'Kidney function and electrolytes', time: 'Today 06:00', rows: [
        ['Sodium', '133', 'mmol/L', '135–145'], ['Potassium', '3.3', 'mmol/L', '3.5–5.1'], ['Urea', '9.6', 'mmol/L', '2.5–7.8'],
        ['Creatinine', '104', 'µmol/L', '45–90'], ['Glucose (random)', '106', 'mg/dL', '70–140']],
        note: 'Creatinine was 72 µmol/L at her clinic visit three months ago.', evidence: ['labRenal'] },
      { id: 'ecg', kind: 'ecg', name: '12-lead ECG (admission)', time: 'Yesterday 16:40',
        report: 'Sinus rhythm 76/min. Normal PR and QRS intervals. No ST-segment changes. No pauses or arrhythmia on the rhythm strip.', evidence: ['labEcg'] },
    ],
  });

  add('fahad', {
    evidence: { labKetone: 'Blood ketones 0.3 mmol/L: no ketosis' },
    results: [
      { id: 'ketone', kind: 'lab', name: 'Blood ketones (point of care)', time: '21:15', after: 1, rows: [['β-hydroxybutyrate', '0.3', 'mmol/L', '0.0–0.6']],
        note: 'Checked with the capillary glucose because he has type 1 diabetes.', evidence: ['labKetone'] },
      { id: 'venous', kind: 'lab', name: 'Venous bloods (sent at triage)', time: '20:58', pending: 'Laboratory glucose and electrolytes not back yet. Bedside readings guide treatment now.' },
    ],
  });

  add('majed', {
    evidence: {
      labCoag: 'Clotting screen near normal, which does not rule out apixaban’s effect',
      labGlu: 'Capillary glucose 104 mg/dL: low glucose does not explain the drowsiness',
    },
    links: { cerebral: ['labCoag'] },
    results: [
      { id: 'coag', kind: 'lab', name: 'Clotting screen', time: '15:05', rows: [
        ['Prothrombin time', '14.8', 's', '11.0–13.5'], ['INR', '1.3', '', '0.8–1.2'], ['APTT', '33', 's', '25–37']],
        note: 'PT and INR do not measure apixaban reliably. A drug-specific (anti-Xa) level is not available out of hours.', evidence: ['labCoag'] },
      { id: 'fbc', kind: 'lab', name: 'Full blood count', time: '15:05', rows: [
        ['Haemoglobin', '146', 'g/L', '130–170'], ['White cell count', '8.9', '×10⁹/L', '4.0–11.0'], ['Platelets', '228', '×10⁹/L', '150–400']] },
      { id: 'glu', kind: 'lab', name: 'Capillary glucose', time: '16:42', after: 1, rows: [['Glucose', '104', 'mg/dL', '70–140']], evidence: ['labGlu'] },
    ],
  });

  add('hind', {
    evidence: { labEcg: '12-lead ECG: new ST depression and T-wave inversion in the inferior leads' },
    links: { cardiac: ['labEcg'] },
    results: [
      { id: 'cbg', kind: 'lab', name: 'Capillary glucose (triage)', time: '09:24', rows: [['Glucose', '196', 'mg/dL', '70–140']], note: 'Known type 2 diabetes.' },
      { id: 'ecg', kind: 'ecg', name: '12-lead ECG', time: '—', pending: 'Not recorded yet.' },
    ],
    reports: {
      ecg: { kind: 'ecg', name: '12-lead ECG', report: 'Sinus tachycardia 106/min. Horizontal ST depression of 1–1.5 mm with T-wave inversion in II, III and aVF. No ST elevation. No previous ECG for comparison.', evidence: ['labEcg'] },
      iv: { kind: 'lab', name: 'Bloods sent', report: 'High-sensitivity troponin, full blood count, kidney function and glucose sent. The first troponin is due after this scenario ends; one normal value this early would not rule out a heart attack.' },
    },
  });

  add('yousef', {
    evidence: {
      labVbg: 'Admission venous gas: bicarbonate 16 mmol/L, urea raised',
      labUrine: 'Concentrated urine with ketones 2+',
    },
    links: { fluid: ['labVbg', 'labUrine'] },
    results: [
      { id: 'vbg', kind: 'lab', name: 'Venous blood gas and electrolytes (admission)', time: '14:30', rows: [
        ['pH', '7.31', '', '7.35–7.45'], ['Bicarbonate', '16', 'mmol/L', '22–26'], ['Sodium', '134', 'mmol/L', '135–145'],
        ['Potassium', '3.4', 'mmol/L', '3.5–5.0'], ['Urea', '7.9', 'mmol/L', '1.8–6.4'], ['Glucose', '74', 'mg/dL', '70–140']],
        note: 'Child reference ranges (approximate).', evidence: ['labVbg'] },
      { id: 'urine', kind: 'lab', name: 'Urinalysis (bag sample)', time: '15:10', rows: [
        ['Specific gravity', '1.032', '', '1.005–1.030'], ['Ketones', '2+', '', 'Negative', 'A'], ['Leukocytes', 'Negative', '', 'Negative'], ['Nitrite', 'Negative', '', 'Negative']],
        evidence: ['labUrine'] },
    ],
  });

  add('lama', {
    results: [
      { id: 'swab', kind: 'lab', name: 'Nasal swab PCR', time: 'Today 08:40', rows: [
        ['RSV', 'Detected', '', 'Not detected', 'A'], ['Influenza A/B', 'Not detected', '', 'Not detected'], ['SARS-CoV-2', 'Not detected', '', 'Not detected']],
        note: 'Confirms the cause of the bronchiolitis. It does not show how hard she is working to breathe.' },
      { id: 'cxr', kind: 'img', name: 'Chest X-ray', time: '—', pending: 'Not requested: a chest X-ray is not routine in typical bronchiolitis.' },
    ],
  });

  add('saud', {
    evidence: { labVbg: '19:46 venous gas: lactate 3.8 mmol/L, base excess −6' },
    links: { shock: ['labVbg'] },
    results: [
      { id: 'vbg', kind: 'lab', name: 'Venous blood gas (point of care)', time: '19:46', after: 1, rows: [
        ['pH', '7.31', '', '7.35–7.45'], ['Lactate', '3.8', 'mmol/L', '0.5–2.0'], ['Base excess', '−6', 'mmol/L', '−2–2'], ['Glucose', '88', 'mg/dL', '70–140']],
        note: 'Taken with the observations after the rash was found.', evidence: ['labVbg'] },
      { id: 'cultures', kind: 'lab', name: 'Blood cultures', time: '—', pending: 'Not taken yet.' },
    ],
    labs: [
      { id: 'vbg', name: 'Venous blood gas', label: 'Repeat the venous gas (point of care)', min: 2, note: 'Lactate shows how well his tissues are perfused.', rows: [
        ['pH', '', '7.35–7.45', [7.37, 7.31, 7.24, 7.15], 2], ['Lactate', 'mmol/L', '0.5–2.0', [2.1, 3.8, 5.6, 7.9], 1],
        ['Base excess', 'mmol/L', '−2–2', [-2, -6, -10, -14], 0]] },
    ],
  });

  add('sara', {
    evidence: { labRenal: 'Admission bloods: potassium 3.1, sodium 132 mmol/L' },
    links: { fluid: ['labRenal'] },
    results: [
      { id: 'renal', kind: 'lab', name: 'Kidney function and electrolytes (admission)', time: 'Today', rows: [
        ['Sodium', '132', 'mmol/L', '135–145'], ['Potassium', '3.1', 'mmol/L', '3.5–5.1'], ['Urea', '6.9', 'mmol/L', '2.5–7.8'],
        ['Creatinine', '58', 'µmol/L', '35–75'], ['Glucose (random)', '82', 'mg/dL', '70–140']], evidence: ['labRenal'] },
      { id: 'tft', kind: 'lab', name: 'Thyroid function', time: 'Today', pending: 'Sent; result due tomorrow.' },
    ],
  });

  add('amal', {
    evidence: { labPet: 'Today’s bloods: platelets down from 182 to 104, ALT 92 and AST 118 U/L' },
    links: { dyad: ['labPet'] },
    results: [
      { id: 'pet1', kind: 'lab', name: 'Pre-eclampsia bloods (admission)', time: 'Yesterday 14:00', rows: [
        ['Haemoglobin', '118', 'g/L', '110–140'], ['Platelets', '182', '×10⁹/L', '150–400'], ['ALT', '24', 'U/L', '7–35'],
        ['Creatinine', '58', 'µmol/L', '35–75'], ['Urine protein:creatinine ratio', '52', 'mg/mmol', '0–30']] },
      { id: 'pet2', kind: 'lab', name: 'Pre-eclampsia bloods (today)', time: 'Sent 18:00 · back 22:50', rows: [
        ['Haemoglobin', '116', 'g/L', '110–140'], ['Platelets', '104', '×10⁹/L', '150–400'], ['ALT', '92', 'U/L', '7–35'],
        ['AST', '118', 'U/L', '10–35'], ['LDH', '640', 'U/L', '120–250'], ['Creatinine', '86', 'µmol/L', '35–75']],
        note: 'Reported to the ward at 22:50; not yet reviewed. Ranges are approximate for pregnancy.', evidence: ['labPet'] },
    ],
  });

  add('dalal', {
    evidence: { labVbg: '03:22 venous gas: lactate 2.6 mmol/L; Hb 98 g/L only slightly below her antenatal 104' },
    links: { fluid: ['labVbg'] },
    results: [
      { id: 'labour', kind: 'lab', name: 'Bloods in labour', time: 'Yesterday 18:40', rows: [
        ['Haemoglobin', '106', 'g/L', '110–150'], ['Platelets', '214', '×10⁹/L', '150–400'], ['Blood group', 'O RhD positive', '', ''], ['Antibody screen', 'Negative', '', 'Negative']] },
      { id: 'vbg', kind: 'lab', name: 'Venous blood gas (point of care)', time: '03:22', after: 1, rows: [
        ['pH', '7.36', '', '7.35–7.45'], ['Lactate', '2.6', 'mmol/L', '0.5–2.0'], ['Haemoglobin', '98', 'g/L', '110–150']],
        note: 'Haemoglobin falls late in acute bleeding: a near-baseline value does not show how much she has lost.', evidence: ['labVbg'] },
    ],
    labs: [
      { id: 'vbg', name: 'Venous blood gas', label: 'Repeat the venous gas (point of care)', min: 2, note: 'Lactate shows how well her tissues are perfused. Haemoglobin lags behind blood loss.', rows: [
        ['pH', '', '7.35–7.45', [7.39, 7.36, 7.30, 7.21], 2], ['Lactate', 'mmol/L', '0.5–2.0', [1.6, 2.6, 4.2, 6.2], 1]] },
    ],
  });
})();
