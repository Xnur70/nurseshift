{
'use strict';
const CASES = window.NS_CASES;
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};

/* ---------- interface text ---------- */
const T = {
  ar: {
    cases: 'الحالات', classroom: 'نشاط المحاضرة', night: 'نوبة الليل', nightStrip: 'جرّب وضع اللعب الجديد: نوبة ليل بأسلوب ألعاب البكسل. تمشي في الجناح وتقابل مرضاك وترتب أولوياتك.', nightTry: 'جرّب', other: 'English', darkMode: 'الوضع الداكن',
    heroA: 'حالة سريرية', heroB: 'ما الأولوية التمريضية؟', explore: 'اكتشف الحالات', presentClass: 'اعرض حالة في المحاضرة', resumeWhere: 'تابع من حيث توقفت',
    mascotAlt: 'رسم لممرض وممرضة يرتديان نظارات الواقع الافتراضي', tagline: 'حالات افتراضية للتدريب التمريضي', copyright: '© ٢٠٢٦ نايف الغامدي · NurseShift · جميع الحقوق محفوظة',
    backHome: 'العودة للرئيسية', dxEyebrow: 'التشخيصات التمريضية', pickPatient: 'اختر حالتك', pickText: 'راجع الملف، تحدّث إلى المريض، وقارن القراءات، ثم تصرّف وراقب كيف يستجيب قبل ترتيب التشخيصات حسب الأولوية.',
    heroTitle: 'اقرأ المريض قبل أن تقرّر',
    heroText: 'أجرِ مقابلة مع المريض، وقارن قراءاته، وتصرّف وهو يتحسّن أو يتدهور أمامك، ثم رتّب التشخيصات التمريضية بحسب الأولوية.',
    start: 'ابدأ الحالة', resume: 'أكمل', review: 'راجع النتيجة', notStarted: 'لم تبدأ', inProgress: 'قيد العمل', best: 'أفضل نتيجة',
    years: 'سنة', how: 'كيف تعمل الحالة',
    how1: 'استلم التسليم', how1t: 'ملخص قصير من الزميل وما يقلقه.',
    how2: 'اجمع الأدلة', how2t: 'الملف والمقابلة والقياسات. كل معلومة تكتشفها تدخل دفترك.',
    how3: 'تصرّف وراقب', how3t: 'الوقت يمشي، وكل قرار يغيّر حالة المريض والمؤشرات أمامك.',
    how4: 'قارن وتعلّم', how4t: 'نتيجة من 100 مع مراجعة لكل اختيار ومراجع للقراءة.',
    eduText: 'اعرض الحالة على الشاشة خطوة بخطوة، شغّلوا مشهد الاستجابة معًا، وناقشوا. الشريحة الأخيرة ملخص للترتيب الصحيح والإجراءات الصحيحة مع السبب.',
    foot1: 'المرضى والأحداث خيالية لأغراض التعليم. مراجعة أعضاء هيئة التدريس للمحتوى السريري لم تكتمل بعد.',
    foot2: 'تقدّمك محفوظ في هذا المتصفح فقط، بلا حساب.', resetAll: 'امسح كل التقدّم', resetSure: 'متأكد؟ اضغط مرة ثانية',
    back: 'كل الحالات',
    steps: ['التقييم', 'الاستجابة', 'التشخيص', 'النتيجة'],
    labH: 'نتائج الفحوصات والأشعة', labHint: 'افتح النتيجة لتقرأها. القيم خارج المدى المرجعي معلَّمة، والنتائج المهمة تدخل دفترك.', labOpen: 'اعرض النتيجة', labHide: 'أخفِ',
    labAfter: 'تتوفر بعد أول قياس', labPending: 'لم تصدر بعد', srcLab: 'الفحوص', labNone: 'لا توجد نتائج لهذه الحالة.',
    kLab: 'مختبر', kEcg: 'تخطيط قلب', kImg: 'أشعة', thTest: 'الفحص', thRes: 'النتيجة', thUnit: 'الوحدة', thRef: 'المدى المرجعي',
    refNote: 'المدى المرجعي تقريبي للتعليم ويختلف بين المختبرات.', labsActH: 'اطلب فحصًا (لا يدخل في الدرجة)', labsResH: 'نتائج أثناء الاستجابة', labPrev: 'السابقة',
    sinceH: 'منذ آخر خطوة', trNow: 'الاتجاه الآن', trBetter: 'يتحسّن', trWorse: 'يتدهور', trSame: 'ثابت تقريبًا', helpDue: 'المساعدة التي طلبتها تصل تقريبًا', twLab: 'نتيجة',
    chartH: 'ملف المريض', talkH: 'المقابلة', obsH: 'العلامات الحيوية', homeCasesH: 'اختر مريضك وابدأ',
    nextH: 'جاهز تتصرّف؟', nextText: 'انتقل لمشهد الاستجابة: الوقت يمشي، والمريض يتغيّر حسب قراراتك وتوقيتها.', needObsFirst: 'خذ القياسات أولًا لتفتح مشهد الاستجابة.', goRespond: 'ابدأ مشهد الاستجابة', backStation: 'ارجع للتقييم', progress: 'تقدّمك',
    notebook: 'دفتر الأدلة', notebookEmpty: 'لم تجمع أدلة بعد. افتح الملف أو اسأل المريض.',
    found: 'دليل', srcChart: 'الملف', srcTalk: 'المقابلة', srcObs: 'القياس',
    brief: 'تسليم من زميلك', briefGo: 'افتح ملف المريض',
    openChart: 'افتح الملف واقرأه', chartRead: 'قرأت الملف. أُضيفت المعلومات إلى دفترك.',
    history: 'التاريخ المرضي', meds: 'الأدوية', handover: 'ملاحظات النوبة',
    talkHint: 'اختر سؤالًا. أعد السؤال بعد قياسات جديدة، فقد تتغيّر الإجابة.',
    you: 'أنت', askAgain: 'اسأل مرة ثانية', asked: 'سُئل',
    measure1: 'خذ القياسات الآن', measure2: 'أعد القياس', measuredAll: 'سُجّلت كل القياسات',
    baseline: 'سابقة', trend: 'الاتجاه عبر الوقت',
    bandNote: 'التظليل تقريبي حسب نطاقات NEWS2 لكل قياس، للتعليم فقط.',
    candidates: 'التشخيصات المقترحة', yourList: 'ترتيبك للأولويات', add: 'أضف',
    listEmpty: 'اضغط «أضف» على تشخيص. الأول في القائمة هو أولويتك الأولى.',
    up: 'أعلى', down: 'أسفل', remove: 'احذف', linkFindings: 'اربط الأدلة', linked: 'مربوط',
    noFound: 'اجمع أدلة أولًا لتربطها.',
    reasoning: 'لماذا اخترت أولويتك الأولى؟', reasoningPh: 'اكتب سطرين بلغتك…',
    needs: 'قبل الإرسال:', needChart: 'افتح الملف', needTalk: 'اسأل المريض سؤالًا واحدًا على الأقل', needObs: 'خذ قياسًا جديدًا',
    needTwo: 'رتّب تشخيصين على الأقل', needLinks: 'اربط دليلًا بكل تشخيص', needWhy: 'اكتب سبب أولويتك',
    submit: 'أرسل ترتيبي', score: 'النتيجة', of: 'من',
    sel: 'اختيار التشخيصات', pri: 'ترتيب الأولوية', evi: 'ربط الأدلة',
    yours: 'ترتيبك', reference: 'الترتيب المرجعي', supported: 'مدعوم بالأدلة', notSupported: 'غير مدعوم في هذه الحالة',
    missed: 'تشخيصات مدعومة لم تخترها', rationale: 'لماذا هذا الترتيب', sources: 'للقراءة',
    matched: 'أدلة في محلها', unrelated: 'أدلة لا تدعم هذا التشخيص', missedFindings: 'أدلة داعمة لم تربطها',
    tipSel: 'ركّز في المحاولة القادمة على اختيار التشخيصات: ابحث عن كل تشخيص تدعمه الأدلة، واترك ما لا يدعمه شيء.',
    tipPri: 'ركّز في المحاولة القادمة على الأولوية: ما الذي يهدد المريض الآن أكثر من غيره؟',
    tipEvi: 'ركّز في المحاولة القادمة على الأدلة: اربط القراءة المتكررة والتغيّر عن القراءة السابقة، لا قراءة واحدة.',
    revise: 'عدّل ترتيبي', restart: 'ابدأ الحالة من جديد', notYet: 'أرسل ترتيبك من خطوة التشخيص لتظهر النتيجة.',
    scoreNote: 'أوزان النقاط اختيار تصميمي للمحاكاة وليست معيارًا سريريًا.',
    attempts: 'محاولاتك',
    nandaHint: 'التشخيصات بمسميات NANDA-I ‏(2024–2026). صياغة التشخيص الفعلي: المشكلة، related to (السبب)، as evidenced by (الأدلة). وتشخيص الخطر: Risk for…، as evidenced by risk factors (عوامل الخطر).',
    relatedTo: 'related to: اكتب السبب الذي يعالجه التمريض (اختياري، بالإنجليزي)', relatedPh: 'related to …',
    yourStmt: 'صياغتك', refStmt: 'الصياغة المرجعية (NANDA-I)', yourRt: 'السبب الذي كتبته',
    clsTitle: 'نشاط المحاضرة', present: 'اعرض', prev: 'السابق', next: 'التالي',
    slides: ['المريض', 'الملف', 'العلامات الحيوية', 'المقابلة', 'الاستجابة', 'الملخص'],
    sumTitle: 'ملخص الحالة', sumText: 'الترتيب الصحيح للتشخيصات التمريضية، والإجراءات الصحيحة في مشهد الاستجابة.',
    sumRank: 'الترتيب الصحيح للأولويات', sumNotSup: 'تشخيصات لا تدعمها الأدلة',
    sumActs: 'الإجراءات الصحيحة', sumKey: 'إجراءات الأولوية بالترتيب', sumGood: 'إجراءات مفيدة بعدها', sumNeutral: 'ليست أولوية الآن', sumHarm: 'تجنّبها: غير آمنة',
    within: 'خلال', unsafeLater: 'تصير غير آمنة لو تدهور المريض',
    askRank: 'قبل الكشف: ما الأولوية الأولى؟ وأي دليل حسم قراركم؟', askActs: 'قبل الكشف: ما أول ثلاثة إجراءات؟ ومتى؟',
    revealRank: 'اكشف الترتيب', revealActs: 'اكشف الإجراءات', hideIt: 'أخفِ',
    ward: 'القسم', levelF: 'المستوى', all: 'الكل', noMatch: 'لا توجد حالات بهذا الاختيار.', casesCount: 'حالة', bestCare: 'أفضل استجابة',
    depts: { er: 'الطوارئ', peds: 'الأطفال', medsurg: 'الباطنة والجراحة', women: 'النساء والولادة' }, lvls: { 1: 'مبتدئ', 2: 'متوسط', 3: 'متقدم' },
    simLocked: 'خذ القياسات أولًا في خطوة التقييم، ثم ارجع هنا لتتصرّف.',
    simIntro: 'الوقت يمشي من الآن. كل إجراء ياخذ دقائق، والمريض يتحسّن أو يتدهور حسب قراراتك وتوقيتها.',
    min: 'د', measuredAt: 'قيس', actionsH: 'ماذا تفعل الآن؟', reassess: 'خذ قياسات كاملة', wait5: 'راقب ٥ دقائق', endSim: 'أنهِ وسلّم',
    endHint: 'عند التسليم يكمل الوقت حتى نهاية المشهد على خطتك الحالية.', timelineH: 'السجل', twWait: 'راقبت ٥ دقائق', twHand: 'سلّمت المريض، والخطة تكمل حتى نهاية المشهد', twEnd: 'نهاية المشهد', twObs: 'قياسات',
    stBetter: 'تحسّن', stNow: 'بلا تغيّر يُذكر', stWorse: 'تدهور', stCritical: 'حالة حرجة', patientNow: 'المريض الآن',
    careH: 'استجابة المريض', cKey: 'الإجراءات الأولوية وتوقيتها', cPatient: 'حالة المريض في النهاية', cEval: 'إعادة التقييم', cSafety: 'السلامة',
    debrief: 'مراجعة قراراتك', kKey: 'أولوية', kGood: 'مفيد', kNeutral: 'ليس الآن', kHarm: 'غير آمن', missedKey: 'إجراء أولوية لم تقم به', lateKey: 'متأخر', unsafeNow: 'غير آمن في ذلك الوقت',
    toDx: 'رتّب التشخيصات', replaySim: 'أعد المشهد', needSim: 'أكمل مشهد الاستجابة', simNote: 'نموذج المحاكاة مبسّط للتعليم وليس تنبؤًا سريريًا. أوزان النقاط اختيار تصميمي.',
    careNotYet: 'لم تُكمل مشهد الاستجابة بعد.', resetSim: 'ابدأ من جديد', classSimNote: 'شغّلوا المشهد معًا: اسألوا الفصل «ماذا نفعل الآن؟» قبل كل ضغطة.',
    bandCase: 'هذه الحالة تستخدم نطاقات تقريبية خاصة بالعمر أو الحمل بدل NEWS2 لبعض القياسات.', bandGlu: 'تظليل السكر حسب مستويات الهبوط (أقل من ٧٠ وأقل من ٥٤ ملغم/دسل).',
  },
  en: {
    cases: 'Cases', classroom: 'Classroom activity', night: 'Night shift', nightStrip: 'Try the new game mode: a pixel-art night shift. Walk the ward, meet your patients and set your priorities.', nightTry: 'Try it', other: 'عربي', darkMode: 'Dark mode',
    heroA: 'A clinical case', heroB: 'What is the nursing priority?', explore: 'Explore cases', presentClass: 'Present a case to class', resumeWhere: 'Resume where you left off',
    mascotAlt: 'Illustration of two nurses wearing virtual reality headsets', tagline: 'Fictional cases for nursing education', copyright: '© 2026 Naif Alghamdi · NurseShift · All rights reserved',
    backHome: 'Back to home', dxEyebrow: 'Nursing diagnoses', pickPatient: 'Choose your patient', pickText: 'Review the chart, talk with the patient, compare the readings, then act and watch the response before ranking the diagnoses by priority.',
    heroTitle: 'Read the patient before you decide',
    heroText: 'Interview your patient, compare the observations, act while the patient improves or deteriorates in front of you, then rank the nursing diagnoses.',
    start: 'Start case', resume: 'Continue', review: 'See result', notStarted: 'Not started', inProgress: 'In progress', best: 'Best score',
    years: 'yrs', how: 'How a case works',
    how1: 'Take handover', how1t: 'A short brief from a colleague and what worries them.',
    how2: 'Gather evidence', how2t: 'Chart, interview and observations. Everything you find goes into your notebook.',
    how3: 'Act and watch', how3t: 'The clock runs, and every decision changes the patient and the monitor.',
    how4: 'Compare and learn', how4t: 'A score out of 100, a review of every choice and sources to read.',
    eduText: 'Present the case on screen step by step, run the response scenario together and discuss. The last slide summarises the correct ranking and the correct actions, with the reasons.',
    foot1: 'Patients and events are fictional and for teaching. Faculty review of the clinical content is still pending.',
    foot2: 'Progress is stored in this browser only, with no account.', resetAll: 'Clear all progress', resetSure: 'Sure? Press again',
    back: 'All cases',
    steps: ['Assess', 'Respond', 'Diagnose', 'Result'],
    labH: 'Lab and imaging results', labHint: 'Open a result to read it. Values outside the reference range are flagged, and key findings go into your notebook.', labOpen: 'View result', labHide: 'Hide',
    labAfter: 'Available after your first observations', labPending: 'Not back yet', srcLab: 'Results', labNone: 'No results for this case.',
    kLab: 'Lab', kEcg: 'ECG', kImg: 'Imaging', thTest: 'Test', thRes: 'Result', thUnit: 'Unit', thRef: 'Reference',
    refNote: 'Reference ranges are approximate, for teaching, and vary between laboratories.', labsActH: 'Order a test (not scored)', labsResH: 'Results during the response', labPrev: 'earlier',
    sinceH: 'Since your last step', trNow: 'Direction now', trBetter: 'Improving', trWorse: 'Worsening', trSame: 'About steady', helpDue: 'The help you called is due at about', twLab: 'Result',
    chartH: 'Patient chart', talkH: 'Interview', obsH: 'Observations', homeCasesH: 'Pick a patient and start',
    nextH: 'Ready to act?', nextText: 'Move to the response scenario: the clock runs and the patient changes with your decisions and their timing.', needObsFirst: 'Take observations first to unlock the response scenario.', goRespond: 'Start the response scenario', backStation: 'Back to Assess', progress: 'Your progress',
    notebook: 'Evidence notebook', notebookEmpty: 'No evidence yet. Open the chart or ask the patient.',
    found: 'findings', srcChart: 'Chart', srcTalk: 'Interview', srcObs: 'Obs',
    brief: 'Handover from your colleague', briefGo: 'Open the chart',
    openChart: 'Open and read the chart', chartRead: 'Chart read. The details are in your notebook.',
    history: 'History', meds: 'Medication', handover: 'Shift notes',
    talkHint: 'Choose a question. Ask again after new observations, as answers can change.',
    you: 'You', askAgain: 'Ask again', asked: 'Asked',
    measure1: 'Take observations now', measure2: 'Repeat observations', measuredAll: 'All observations recorded',
    baseline: 'Baseline', trend: 'Trend over time',
    bandNote: 'Shading roughly follows NEWS2 single-parameter bands, for teaching only.',
    candidates: 'Candidate diagnoses', yourList: 'Your priority order', add: 'Add',
    listEmpty: 'Press “Add” on a diagnosis. The top of the list is your first priority.',
    up: 'Up', down: 'Down', remove: 'Remove', linkFindings: 'Link evidence', linked: 'linked',
    noFound: 'Gather evidence first to link it.',
    reasoning: 'Why is your first priority first?', reasoningPh: 'Two lines in your own words…',
    needs: 'Before you submit:', needChart: 'Open the chart', needTalk: 'Ask the patient at least one question', needObs: 'Take a new set of observations',
    needTwo: 'Rank at least two diagnoses', needLinks: 'Link evidence to every diagnosis', needWhy: 'Explain your first priority',
    submit: 'Submit my ranking', score: 'Score', of: 'of',
    sel: 'Diagnosis selection', pri: 'Prioritisation', evi: 'Evidence links',
    yours: 'Your order', reference: 'Reference order', supported: 'Supported by evidence', notSupported: 'Not supported in this case',
    missed: 'Supported diagnoses you left out', rationale: 'Why this order', sources: 'Further reading',
    matched: 'Evidence that fits', unrelated: 'Evidence that does not support it', missedFindings: 'Supporting evidence you did not link',
    tipSel: 'Next attempt, focus on selection: include every diagnosis the evidence supports and leave out what nothing supports.',
    tipPri: 'Next attempt, focus on priority: what threatens the patient most right now?',
    tipEvi: 'Next attempt, focus on evidence: link the repeat reading and the change from baseline, not one reading.',
    revise: 'Revise my ranking', restart: 'Restart the case', notYet: 'Submit your ranking from the Diagnose step to see your result.',
    scoreNote: 'Point weights are a simulation design choice, not a clinical standard.',
    attempts: 'Your attempts',
    nandaHint: 'Diagnoses use NANDA-I 2024–2026 labels. A problem-focused diagnosis reads: problem, related to (cause), as evidenced by (findings). A risk diagnosis reads: risk for…, as evidenced by risk factors.',
    relatedTo: 'Related to: the cause nursing care can address (optional)', relatedPh: 'related to …',
    yourStmt: 'Your statement', refStmt: 'Reference NANDA-I statement', yourRt: 'Your “related to”',
    clsTitle: 'Classroom activity', present: 'Present', prev: 'Previous', next: 'Next',
    slides: ['Patient', 'Chart', 'Observations', 'Interview', 'Respond', 'Summary'],
    sumTitle: 'Case summary', sumText: 'The correct ranking of the nursing diagnoses, and the correct actions in the response scenario.',
    sumRank: 'Correct priority ranking', sumNotSup: 'Diagnoses the evidence does not support',
    sumActs: 'Correct actions', sumKey: 'Priority actions, in order', sumGood: 'Helpful actions after them', sumNeutral: 'Not a priority now', sumHarm: 'Avoid: unsafe',
    within: 'within', unsafeLater: 'Becomes unsafe if the patient deteriorates',
    askRank: 'Before revealing: what is the first priority, and which evidence decided it?', askActs: 'Before revealing: what are the first three actions, and when?',
    revealRank: 'Reveal the ranking', revealActs: 'Reveal the actions', hideIt: 'Hide',
    ward: 'Ward', levelF: 'Level', all: 'All', noMatch: 'No cases match this choice.', casesCount: 'cases', bestCare: 'Best response',
    depts: { er: 'Emergency', peds: 'Paediatrics', medsurg: 'Medical-surgical', women: 'Women’s health' }, lvls: { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' },
    simLocked: 'Take observations first in the Assess step, then come back here to act.',
    simIntro: 'The clock runs from here. Every action takes minutes, and the patient improves or deteriorates with your decisions and their timing.',
    min: 'min', measuredAt: 'at', actionsH: 'What do you do now?', reassess: 'Take a full set of observations', wait5: 'Observe for 5 minutes', endSim: 'End and hand over',
    endHint: 'Handing over runs the clock to the end of the scenario on your current plan.', timelineH: 'Timeline', twWait: 'Observed for 5 minutes', twHand: 'Handed over; the plan runs to the end of the scenario', twEnd: 'End of scenario', twObs: 'Observations',
    stBetter: 'Improved', stNow: 'About the same', stWorse: 'Deteriorated', stCritical: 'Critical', patientNow: 'Patient now',
    careH: 'Patient response', cKey: 'Priority actions and timing', cPatient: 'Patient at the end', cEval: 'Re-evaluation', cSafety: 'Safety',
    debrief: 'Review of your decisions', kKey: 'Priority', kGood: 'Helpful', kNeutral: 'Not now', kHarm: 'Unsafe', missedKey: 'Priority action not taken', lateKey: 'late', unsafeNow: 'unsafe at that point',
    toDx: 'Rank the diagnoses', replaySim: 'Replay the scenario', needSim: 'Finish the response scenario', simNote: 'The simulation model is simplified for teaching, not a clinical prediction. Point weights are a design choice.',
    careNotYet: 'You have not finished the response scenario yet.', resetSim: 'Start over', classSimNote: 'Run the scenario together: ask the class “what do we do now?” before each press.',
    bandCase: 'This case uses approximate age- or pregnancy-specific ranges instead of NEWS2 for some readings.', bandGlu: 'Glucose shading follows hypoglycaemia levels (below 70 and below 54 mg/dL).',
  },
};
let lang = store.get('ns.lang') === 'en' ? 'en' : 'ar';
let skin = (() => { try { return localStorage.getItem('nurseshift-theme') === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; } })();
const applySkin = () => { document.documentElement.dataset.skin = skin; };
applySkin();
const t = k => T[lang][k];
const pick = p => Array.isArray(p) ? p[lang === 'ar' ? 0 : 1] : p;
const en = s => `<span lang="en" dir="ltr">${esc(s)}</span>`;
const num = n => lang === 'ar' ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);

/* ---------- state ---------- */
const SIM = window.NS_SIM;
const TABS = 4, T_ASSESS = 0, T_RESPOND = 1, T_DX = 2, T_RESULT = 3;
// earlier versions had one tab per task: v1 [handover, chart, interview, obs, diagnose, result], v2 added respond before diagnose
const V2_TO_STEP = [0, 0, 0, 0, 1, 2, 3];
const blank = () => ({ v: 3, tab: 0, chart: false, log: [], measured: 0, found: [], order: [], links: {}, rt: {}, why: '', submitted: false, attempts: [], sim: [], labs: [] });
const states = {};
function getState(c) {
  if (states[c.id]) return states[c.id];
  const raw = store.get('ns.case.' + c.id); const saved = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  // copy only the known fields from storage, so nothing unexpected (such as __proto__) reaches the state object
  const s = blank(); Object.keys(s).concat(['metric', 'openDx']).forEach(k => { if (Object.prototype.hasOwnProperty.call(saved, k)) s[k] = saved[k]; });
  const valid = Object.keys(c.evidence);
  s.found = (Array.isArray(s.found) ? s.found : []).filter(k => valid.includes(k));
  s.order = (Array.isArray(s.order) ? s.order : []).filter((id, i, a) => c.diagnoses.some(d => d.id === id) && a.indexOf(id) === i);
  const qids = c.questions.map(q => q.id);
  s.log = (Array.isArray(s.log) ? s.log : []).filter(e => Array.isArray(e) && qids.includes(e[0]) && [0, 1, 2].includes(e[1]));
  s.links = Object.fromEntries(s.order.map(id => [id, (s.links && Array.isArray(s.links[id]) ? s.links[id] : []).filter(k => valid.includes(k))]));
  const rt = s.rt && typeof s.rt === 'object' && !Array.isArray(s.rt) ? s.rt : {}; // student's own "related to" text, per ranked diagnosis
  s.rt = Object.fromEntries(s.order.filter(id => Object.prototype.hasOwnProperty.call(rt, id) && typeof rt[id] === 'string').map(id => [id, rt[id].slice(0, 200)]));
  s.why = typeof s.why === 'string' ? s.why.slice(0, 1200) : '';
  s.metric = c.vitals.some(v => v.key && v.key === s.metric) ? s.metric : undefined;
  s.openDx = s.order.includes(s.openDx) ? s.openDx : undefined;
  s.chart = s.chart === true; s.submitted = s.submitted === true;
  s.measured = Math.min(2, Math.max(0, +s.measured || 0));
  s.attempts = (Array.isArray(s.attempts) ? s.attempts : []).filter(a => a && Number.isFinite(a.total)).slice(-8)
    .map(a => ({ total: Math.round(a.total), care: Number.isFinite(a.care) ? Math.round(a.care) : null, date: String(a.date || '').slice(0, 16) }));
  if (Object.keys(saved).length && saved.v !== 3) { // saved before the steps: map the old tab index
    let old = Math.min(6, Math.max(0, Math.floor(+s.tab) || 0));
    if (saved.v !== 2 && old >= 4) old = Math.min(6, old + 1); // saved before the Respond tab existed
    s.tab = V2_TO_STEP[old];
  }
  s.v = 3;
  s.tab = Math.min(TABS - 1, Math.max(0, Math.floor(+s.tab) || 0));
  const rids = resultsOf(c).filter(r => !r.pending).map(r => r.id);
  s.labs = (Array.isArray(s.labs) ? s.labs : []).filter((id, i, a) => rids.includes(id) && a.indexOf(id) === i);
  const ids = c.sim.actions.map(a => a.id).concat(['obs', 'wait', 'end'], (c.sim.labs || []).map(l => 'lab:' + l.id));
  s.sim = (Array.isArray(s.sim) ? s.sim : []).filter(x => ids.includes(x)).slice(0, 200);
  return (states[c.id] = s);
}
// the evolving scenario is replayed from the saved list of commands
const sims = {};
const simOf = c => sims[c.id] || (sims[c.id] = SIM.replay(c, getState(c).sim));
const ageText = c => c.ageLabel ? pick(c.ageLabel) : `${num(c.age)} ${t('years')}`;
const save = c => store.set('ns.case.' + c.id, states[c.id]);
const discover = (s, codes) => codes.forEach(k => { if (!s.found.includes(k)) s.found.push(k); });
// a result that comes from a Respond action (such as the 12-lead ECG) goes into the notebook once the action is done
const reportEvidence = (c, s, st) => st.log.forEach(e => { if (e.kind === 'act' && !e.unsafe) { const a = SIM.action(c, e.id); if (a && a.report) discover(s, a.report.evidence || []); } });
const resultsOf = c => c.results || [];
const reportsOf = c => c.sim.actions.filter(a => a.report);
function sourceOf(c, k) {
  if (c.chart.evidence.includes(k)) return 'srcChart';
  if (resultsOf(c).some(r => (r.evidence || []).includes(k)) || reportsOf(c).some(a => (a.report.evidence || []).includes(k))) return 'srcLab';
  if (c.readings.some(r => r.evidence.includes(k))) return 'srcObs';
  return 'srcTalk';
}

/* ---------- scoring (simulation design choice) ---------- */
function score(c, s) {
  const supported = c.diagnoses.filter(d => d.links.length);
  const chosen = s.order.map(id => c.diagnoses.find(d => d.id === id));
  const hits = chosen.filter(d => d.links.length).length;
  const misses = chosen.length - hits;
  const sel = Math.max(0, Math.round(30 * hits / supported.length - 8 * misses));
  let pri = s.order[0] === c.first ? 25 : 0;
  let pairs = 0, good = 0;
  chosen.forEach((a, i) => chosen.slice(i + 1).forEach(b => {
    if (!!a.links.length !== !!b.links.length) { pairs++; if (a.links.length) good++; }
  }));
  pri += pairs ? Math.round(15 * good / pairs) : (hits ? 15 : 0);
  const per = supported.map(d => {
    const mine = s.links[d.id] || [];
    if (!s.order.includes(d.id)) return 0;
    const m = mine.filter(k => d.links.includes(k)).length;
    const wrong = mine.length - m;
    return Math.max(0, Math.min(1, m / Math.min(3, d.links.length)) - 0.25 * wrong);
  });
  const evi = Math.round(30 * per.reduce((a, b) => a + b, 0) / supported.length);
  return { sel, pri, evi, total: sel + pri + evi };
}
function missing(c, s) {
  const out = [];
  if (!s.chart) out.push('needChart');
  if (!s.log.length) out.push('needTalk');
  if (!s.measured) out.push('needObs');
  if (!simOf(c).ended) out.push('needSim');
  if (s.order.length < 2) out.push('needTwo');
  if (s.order.some(id => !(s.links[id] || []).length)) out.push('needLinks');
  if (!s.why.trim()) out.push('needWhy');
  return out;
}

/* ---------- vital signs ---------- */
function parse(v) {
  const m = String(v).match(/^(\d+(?:\.\d+)?)(?:\/(\d+))?\s*(.*)$/);
  return m ? { a: +m[1], b: m[2] ? +m[2] : null, unit: m[3] } : null;
}
// approximate NEWS2 single-parameter score: 0 normal, 1-2 amber, 3 red.
// A case can give its own ranges (children, pregnancy): [red at or below, amber below, amber above, red at or above].
function band(c, key, v) {
  const p = parse(v); if (!p) return 0; const x = p.a;
  const own = c && c.bands && c.bands[key];
  if (own) return x <= own[0] || x >= own[3] ? 3 : x < own[1] || x > own[2] ? 2 : 0;
  if (key === 'glu') return x < 54 ? 3 : x < 70 ? 2 : x > 250 ? 2 : x > 180 ? 1 : 0;
  if (key === 'spo2') return x <= 91 ? 3 : x <= 93 ? 2 : x <= 95 ? 1 : 0;
  if (key === 'rr') return x <= 8 || x >= 25 ? 3 : x >= 21 ? 2 : x <= 11 ? 1 : 0;
  if (key === 'hr') return x <= 40 || x >= 131 ? 3 : x >= 111 ? 2 : x <= 50 || x >= 91 ? 1 : 0;
  if (key === 'bp') return x <= 90 || x >= 220 ? 3 : x <= 100 ? 2 : x <= 110 ? 1 : 0;
  if (key === 'temp') return x <= 35 ? 3 : x >= 39.1 ? 2 : x <= 36 || x >= 38.1 ? 1 : 0;
  return 0;
}
const normal = { spo2: [96, 100], rr: [12, 20], hr: [51, 90], bp: [111, 219], temp: [36.1, 38], glu: [70, 180] };
const normalFor = (c, key) => c.bands && c.bands[key] ? [c.bands[key][1], c.bands[key][2]] : normal[key];
const tone = b => b >= 3 ? 'red' : b ? 'amber' : '';

function vitalsTable(c, shown) {
  const head = c.readings.slice(0, shown).map((r, i) => `<th>${esc(r.time)}${i === 0 ? `<small>${t('baseline')}</small>` : ''}</th>`).join('');
  const rows = c.vitals.map(v => `<tr><th scope="row">${en(v.label)}</th>${v.values.slice(0, shown).map(x => `<td class="${tone(v.key ? band(c, v.key, x) : 0)}">${en(x)}</td>`).join('')}</tr>`).join('');
  return `<div class="scroll"><table class="obs" dir="ltr"><thead><tr><th></th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
function drawTrend(el, c, key, shown) {
  const v = c.vitals.find(x => x.key === key); if (!v || !el) return;
  const pts = v.values.slice(0, shown).map((x, i) => Object.assign({ i }, parse(x))).filter(p => p.a != null);
  const W = el.clientWidth, H = el.clientHeight; if (!W || !pts.length) return;
  const L = 46, R = 40, Tp = 22, B = 34;
  const all = pts.flatMap(p => p.b == null ? [p.a] : [p.a, p.b]);
  const nb = normalFor(c, key) || [Math.min(...all), Math.max(...all)];
  let lo = Math.min(...all, key === 'bp' ? 60 : nb[0]), hi = Math.max(...all, key === 'bp' ? 140 : nb[0]);
  if (key === 'spo2') { lo = Math.min(lo, 85); hi = 100; }
  const pad = (hi - lo) * 0.12 || 2; lo -= pad; hi += pad;
  const x = i => shown === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (c.readings.length - 1);
  const y = n => Tp + (hi - n) / (hi - lo) * (H - Tp - B);
  const ticks = []; const step = (hi - lo) > 60 ? 20 : (hi - lo) > 24 ? 10 : (hi - lo) > 10 ? 4 : 2;
  for (let n = Math.ceil(lo / step) * step; n <= hi; n += step) ticks.push(n);
  const nTop = y(Math.min(hi, nb[1])), nBot = y(Math.max(lo, nb[0]));
  const line = (vals, cls) => `<polyline class="${cls}" points="${vals.map(([i, n]) => `${x(i)},${y(n)}`).join(' ')}"/>` +
    vals.map(([i, n]) => `<circle class="${cls} ${cls === 'dia' ? '' : tone(band(c, key, String(n)))}" cx="${x(i)}" cy="${y(n)}" r="6"/><text x="${x(i)}" y="${y(n) - 12}" text-anchor="middle" class="val">${n}</text>`).join('');
  let svg = `<rect class="norm" x="${L}" y="${nTop}" width="${W - L - R}" height="${Math.max(0, nBot - nTop)}"/>`;
  svg += ticks.map(n => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(n)}" y2="${y(n)}"/><text class="tick" x="${L - 8}" y="${y(n) + 4}" text-anchor="end">${n}</text>`).join('');
  svg += c.readings.map((r, i) => `<text class="tick${i < shown ? '' : ' faint'}" x="${x(i)}" y="${H - 10}" text-anchor="middle">${esc(r.time)}</text>`).join('');
  svg += line(pts.map(p => [p.i, p.a]), 'sys');
  if (pts[0].b != null) svg += line(pts.map(p => [p.i, p.b]), 'dia');
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(v.label)}">${svg}</svg>`;
}

/* ---------- case art ---------- */
const imgOf = (c, after) => after && c.imageAfter ? c.imageAfter : c.image;

/* ---------- views ---------- */
const app = $('#app');
let trendObserver = null;

function header(active) {
  return `<header class="top"><div class="top-in">
    <a class="brand" href="#"><img src="art/icon-vr.png" alt="" width="34" height="34"><b dir="ltr">NurseShift</b></a>
    <nav class="mainnav"><a href="#cases" class="${active === 'cases' ? 'on' : ''}">${t('cases')}</a><a href="#class" class="${active === 'class' ? 'on' : ''}">${t('classroom')}</a>${window.NightShift ? `<a href="#night" class="${active === 'night' ? 'on' : ''}">${t('night')}<span class="beta-tag" dir="ltr">Beta</span></a>` : ''}</nav>
    <div class="settings">${themeButton()}<button id="lang" class="ghost" type="button" lang="${lang === 'ar' ? 'en' : 'ar'}">${t('other')}</button></div></div></header>`;
}
function themeButton() {
  return `<button type="button" class="theme-toggle" id="theme" aria-pressed="${skin === 'dark'}" title="${t('darkMode')}" aria-label="${t('darkMode')}"><span class="theme-glyph" aria-hidden="true"></span></button>`;
}
function footer() {
  return `<footer class="foot"><div class="foot-in"><span>${t('tagline')}</span><span>${t('copyright')}</span>
    <span>${t('foot2')} <button id="resetAll" class="link" type="button">${t('resetAll')}</button></span></div><p class="foot-note">${t('foot1')}</p></footer>`;
}

// one heartbeat trace across the hero: flat line with four P-QRS-T complexes, drawn once on load
const TRACE = (() => {
  let d = 'M0 60';
  [150, 450, 750, 1050].forEach(x => { d += ` L${x - 40} 60 Q${x - 30} 50 ${x - 20} 60 L${x - 8} 60 L${x - 3} 68 L${x + 3} 8 L${x + 9} 82 L${x + 14} 60 L${x + 34} 60 Q${x + 50} 44 ${x + 66} 60`; });
  d += ' L1200 60';
  return `<svg class="vr-trace" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true" dir="ltr"><path class="tr-glow" d="${d}" pathLength="1"/><path class="tr-line" d="${d}" pathLength="1"/></svg>`;
})();
function home() {
  // cases in progress first, then the rest in their usual order
  const busy = c => { const s = getState(c); return (s.found.length || s.order.length || s.sim.length) && !s.submitted; };
  const picks = CASES.filter(busy).concat(CASES.filter(c => !busy(c))).slice(0, 6);
  app.innerHTML = header('home') + `<main class="home">
  <section class="vr-welcome" aria-labelledby="welcome-title"><div class="vr-hero">
    <div class="vr-copy">
      <h1 id="welcome-title"><span>${t('heroA')}</span><span class="vr-accent">${t('heroB')}</span></h1>
      <p>${t('heroText')}</p>
      <div class="vr-actions"><a class="btn vr-enter" href="#cases">${t('explore')} <span class="arr" aria-hidden="true"></span></a><a class="btn ghost-btn" href="#class">${t('presentClass')}</a>${resumeLink()}</div>
    </div>
    <div class="vr-stage"><div class="vr-visual" aria-hidden="true"><span class="vr-grid"></span><span class="vr-orbit vr-orbit-outer"></span><span class="vr-orbit vr-orbit-inner"></span><span class="vr-scan"></span><span class="vr-signal"><i></i><i></i><i></i><i></i><i></i></span></div>
      <img class="vr-mascots" src="art/vr-nurses.webp" alt="${t('mascotAlt')}" width="760" height="760"></div>
  </div>${TRACE}</section>
  ${window.NightShift ? `<div class="beta-strip"><a href="#night"><b>${t('night')}<span class="beta-tag" dir="ltr">Beta</span></b><span class="t">${t('nightStrip')}</span><span class="btn ghost-btn">${t('nightTry')} <span class="arr" aria-hidden="true"></span></span></a></div>` : ''}
  <section class="band home-cases"><div class="wrap"><div class="sec-h"><div><p class="eyebrow">${t('dxEyebrow')}</p><h2>${t('homeCasesH')}</h2></div>
    <a class="btn ghost-btn" href="#cases">${t('back')} · ${num(CASES.length)} <span class="arr" aria-hidden="true"></span></a></div>
    <div class="case-grid">${picks.map(caseCard).join('')}</div></div></section>
  <section class="band how"><div class="wrap"><h2>${t('how')}</h2><ol class="how-steps">${[1, 2, 3, 4].map(i => `<li data-reveal-el><span class="sn">${num(i)}</span><b>${t('how' + i)}</b><p>${t('how' + i + 't')}</p></li>`).join('')}</ol></div></section>
  </main>` + footer();
  reveal();
}
function resumeLink() {
  const c = CASES.find(x => { const s = getState(x); return (s.found.length || s.order.length) && !s.submitted; });
  return c ? `<a class="btn ghost-btn" href="#case-${c.id}">${t('resumeWhere')}</a>` : '';
}
// how far a case has come, per step: 0 not started, 1 started, 2 done
function stepState(c, s) {
  const st = simOf(c);
  const assess = [s.chart, s.log.length > 0, s.measured > 0].filter(Boolean).length;
  return [assess === 3 ? 2 : assess ? 1 : 0, st.ended ? 2 : s.sim.length ? 1 : 0, s.submitted ? 2 : s.order.length ? 1 : 0, s.submitted ? 2 : 0];
}
function caseCard(c, i) {
  const s = getState(c), p = stepState(c, s);
  const bestScore = s.attempts.length ? Math.max(...s.attempts.map(a => a.total)) : null;
  const cares = s.attempts.map(a => a.care).filter(n => typeof n === 'number');
  const started = s.found.length || s.order.length || s.sim.length;
  const nextStep = p.findIndex(v => v < 2);
  const status = bestScore != null ? `${t('best')} <b>${num(bestScore)}</b>/${num(100)}${cares.length ? ` · ${t('bestCare')} <b>${num(Math.max(...cares))}</b>/${num(100)}` : ''}`
    : started ? `${t('inProgress')} · ${t('steps')[Math.max(0, nextStep)]}` : t('notStarted');
  const btn = s.submitted ? t('review') : started ? t('resume') : t('start');
  const ring = bestScore != null ? `<span class="cc-ring" style="--p:${Math.max(0, Math.min(100, bestScore))}"><b>${num(bestScore)}</b></span>` : '';
  return `<article class="case-card" data-dept="${c.dept}" data-reveal-el style="--i:${i % 3}"><a href="#case-${c.id}" class="cc-media" tabindex="-1" aria-hidden="true"><img src="${imgOf(c)}" alt="" loading="lazy">
      <span class="cc-tags"><span class="tag">${t('depts')[c.dept] || ''}</span><span class="lvl lv${c.lv}">${pick(c.level)}</span></span>${ring}</a>
    <div class="cc-body"><p class="eyebrow">${pick(c.setting)} · ${ageText(c)} · ${pick(c.name)}</p><h2>${en(c.title)}</h2><p class="cc-sum">${pick(c.summary)}</p>
      <div class="cc-prog"><div class="segs" role="img" aria-label="${t('progress')}: ${p.filter(v => v === 2).length}/4">${p.map((v, j) => `<i class="${v === 2 ? 'on' : v ? 'part' : ''}" title="${t('steps')[j]}"></i>`).join('')}</div><p class="status">${status}</p></div>
      <a class="btn${started ? '' : ' outline'} cc-go" href="#case-${c.id}">${btn} <span class="arr" aria-hidden="true"></span></a></div></article>`;
}
// cards and steps rise in as they scroll into view (skipped when the visitor prefers less motion)
let revealObs = null;
function reveal() {
  if (revealObs) revealObs.disconnect();
  if (reduceMotion() || !('IntersectionObserver' in window)) return;
  const els = [...document.querySelectorAll('[data-reveal-el]')];
  revealObs = new IntersectionObserver(list => {
    let n = 0;
    list.forEach(e => { if (!e.isIntersecting) return; e.target.style.setProperty('--d', n++); e.target.classList.remove('rv-wait'); e.target.classList.add('rv-in'); revealObs.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => { el.classList.add('rv-wait'); revealObs.observe(el); });
}
const DEPTS = ['er', 'peds', 'medsurg', 'women'];
let filt = (() => { const f = store.get('ns.filter') || {}; return { dept: DEPTS.includes(f.dept) ? f.dept : 'all', lv: [1, 2, 3].includes(f.lv) ? f.lv : 'all' }; })();
function casesView() {
  const list = CASES.filter(c => (filt.dept === 'all' || c.dept === filt.dept) && (filt.lv === 'all' || c.lv === filt.lv));
  const chip = (attr, val, label, on) => `<button type="button" class="fchip${on ? ' on' : ''}" data-${attr}="${val}" aria-pressed="${on}">${label}</button>`;
  const filters = `<div class="filters"><div class="frow" role="group" aria-label="${t('ward')}"><span>${t('ward')}</span>${chip('fdept', 'all', t('all'), filt.dept === 'all')}${DEPTS.map(d => chip('fdept', d, t('depts')[d], filt.dept === d)).join('')}</div>
    <div class="frow" role="group" aria-label="${t('levelF')}"><span>${t('levelF')}</span>${chip('flv', 'all', t('all'), filt.lv === 'all')}${[1, 2, 3].map(l => chip('flv', l, t('lvls')[l], filt.lv === l)).join('')}</div></div>`;
  app.innerHTML = header('cases') + `<main class="page"><a class="crumb" href="#">${t('backHome')}</a>
    <p class="eyebrow">${t('dxEyebrow')}</p><h1 class="pg">${t('pickPatient')}</h1><p class="lead">${t('pickText')}</p>
    <p class="links"><a href="#class" class="strong">${t('classroom')}</a></p>${filters}
    <p class="small count">${num(list.length)} ${t('casesCount')}</p>
    <div class="case-grid">${list.map(caseCard).join('') || `<p class="empty-box">${t('noMatch')}</p>`}</div></main>` + footer();
  reveal();
}

const seen = {};
let fresh = ''; // the panel the last click changed, so only it animates on redraw
const ICON = {
  brief: '<svg viewBox="0 0 24 24"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>',
  talk: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
  obs: '<svg viewBox="0 0 24 24"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>',
  lab: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 14h9"/></svg>',
};
function caseView(c) {
  const s = getState(c);
  const st = simOf(c);
  const prog = stepState(c, s);
  const sub = i => i === T_RESPOND && s.sim.length && !st.ended ? `<small dir="ltr">${SIM.clock(c, st.t)}</small>` : i === T_DX && s.order.length && !s.submitted ? `<small>${num(s.order.length)}</small>` : '';
  const tabs = t('steps').map((name, i) => `<button type="button" role="tab" class="tab${s.tab === i ? ' on' : ''}${prog[i] === 2 ? ' done' : ''}" data-tab="${i}" aria-selected="${s.tab === i}"><span class="sn" aria-hidden="true">${prog[i] === 2 && s.tab !== i ? '✓' : num(i + 1)}</span><span class="tab-name">${name}</span>${sub(i)}</button>`).join('');
  const img = imgOf(c, s.measured);
  app.innerHTML = header('cases') + `
  <div class="ws">
    <aside class="patient" data-dept="${c.dept}"><div class="p-img"><img src="${img}" alt=""><a class="back" href="#cases">${t('back')}</a></div>
      <div class="p-body"><h1>${pick(c.name)} <small>${ageText(c)}</small></h1><p class="meta">${pick(c.setting)} · ${pick(c.level)} · <span dir="ltr">${esc(c.clock)}</span></p>
      <h2 class="nb-h">${t('notebook')} <span>${num(s.found.length)}</span></h2>
      <ul class="nb">${s.found.length ? s.found.map((k, i) => `<li class="${i >= (seen[c.id] ?? s.found.length) ? 'new' : ''}"><em class="src ${sourceOf(c, k)}">${t(sourceOf(c, k))}</em>${en(c.evidence[k])}</li>`).join('') : `<li class="empty">${t('notebookEmpty')}</li>`}</ul></div></aside>
    <main class="work"><nav class="steps" role="tablist">${tabs}</nav><div class="pane${s.tab <= T_RESPOND ? ' wide' : ''}" id="pane">${pane(c, s)}</div></main>
  </div>` + footer();
  afterPane(c, s);
  seen[c.id] = s.found.length;
  fresh = '';
  const on = document.querySelector('.tab.on'); const bar = on && on.parentElement;
  if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollLeft += on.getBoundingClientRect().left - bar.getBoundingClientRect().left - 16;
}

function chartBody(c, s) {
  return s.chart ? `<div class="chart">
      ${[['history', c.chart.history], ['meds', c.chart.medication], ['handover', c.chart.handover]].map(([k, list]) => `<section><h3>${t(k)}</h3><ul lang="en" dir="ltr">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div>`
    : `<div class="folder"><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M8 18h38l8 8h58v56H8z" class="f1"/><path d="M8 32h104v50H8z" class="f2"/><path d="M24 50h52M24 62h70M24 74h40" class="f3"/></svg><button class="btn" id="openChart" type="button">${t('openChart')}</button></div>`;
}
// the nurse station: handover, chart, interview and observations side by side
// Room navigation is presentation only. The case owns all clinical progress.
let roomPanel = '';
function bedside(c, s) {
  const enabled = Boolean(roomPanel);
  const toggle = `<button type="button" class="room-switch" data-room="${enabled ? 'classic' : 'brief'}">
    ${enabled ? pick(['العرض المعتاد', 'Classic view']) : pick(['ادخل غرفة نورة', 'Enter Noora’s room'])}</button>`;
  if (!enabled) return toggle + station(c, s);

  const points = [
    ['talk', t('talkH'), s.log.length],
    ['obs', t('obsH'), s.measured],
    ['chart', t('chartH'), s.chart],
  ];
  if (resultsOf(c).length) points.push(['lab', t('labH'), s.labs.length]);
  const talking = roomPanel === 'talk';
  const scene = talking ? 'art/noora-interview.jpg' : imgOf(c, s.measured);
  const buttons = points.map(([id, label, visited]) =>
    `<button type="button" class="room-pin pin-${id}" data-room="${id}" aria-pressed="${id === roomPanel}">
      <span aria-hidden="true">${ICON[id]}</span>${label}${visited ? ' ✓' : ''}</button>`).join('');
  return `<div class="room">
    <div class="room-bar">${toggle}
      <button type="button" data-room="brief" aria-pressed="${roomPanel === 'brief'}">${t('brief')}</button>
    </div>
    <div class="room-scene">
      <img src="${scene}" alt="${pick(['نورة في غرفة التنويم', 'Noora in her hospital room'])}">
      <div class="room-points">${buttons}</div>
    </div>
    ${station(c, s, roomPanel)}
  </div>`;
}

function station(c, s, selected) {
  const panel = (cls, icon, title, status, done, body) => selected && cls !== 'p-' + selected ? '' : `<section class="panel ${cls}${done ? ' done' : ''}${fresh === cls ? ' fresh' : ''}"><h2 class="panel-h"><span class="ico" aria-hidden="true">${ICON[icon]}</span><span>${title}</span>${status ? `<span class="pst">${status}</span>` : ''}</h2>${body}</section>`;
  const asked = new Set(s.log.map(e => e[0])).size;
  return `<div class="station">
    <section class="panel p-brief" ${selected && selected !== 'brief' ? 'hidden' : ''}><span class="ico" aria-hidden="true">${ICON.brief}</span><div><h2>${t('brief')} <span class="pst" dir="ltr">${esc(c.clock)}</span></h2><blockquote class="brief" lang="en" dir="ltr">${esc(c.briefing)}</blockquote></div></section>
    ${panel('p-chart', 'chart', t('chartH'), s.chart ? '✓' : '', s.chart, chartBody(c, s))}
    ${panel('p-talk', 'talk', t('talkH'), `<span dir="ltr">${num(asked)}/${num(c.questions.length)}</span>`, s.log.length > 0, interview(c, s))}
    ${resultsOf(c).length ? panel('p-lab', 'lab', t('labH'), `<span dir="ltr">${num(s.labs.length)}/${num(resultsOf(c).filter(r => !r.pending).length)}</span>`, s.labs.length > 0, labPanel(c, s)) : ''}
    ${panel('p-obs', 'obs', t('obsH'), `<span dir="ltr">${num(s.measured)}/${num(2)}</span>`, s.measured > 0, observations(c, s))}
    <div class="st-next"><div><b>${t('nextH')}</b><p class="small">${t(s.measured ? 'nextText' : 'needObsFirst')}</p></div><button class="btn" data-go="${T_RESPOND}" type="button" ${s.measured ? '' : 'disabled'}>${t('goRespond')} <span class="arr" aria-hidden="true"></span></button></div>
  </div>`;
}
/* ---------- lab, ECG and imaging results ---------- */
const folded = new Set(); // results the student has read and then hidden again (this visit only)
const KLAB = { lab: 'kLab', ecg: 'kEcg', img: 'kImg' };
const FLAG = { H: '▲ H', L: '▼ L', A: '● A' };
// rows: [test, value, unit, ref, flag?] → a table with abnormal values flagged
function labTable(rows) {
  return `<table class="lres" lang="en" dir="ltr"><thead><tr><th>${t('thTest')}</th><th>${t('thRes')}</th><th>${t('thUnit')}</th><th>${t('thRef')}</th></tr></thead><tbody>${rows.map(([test, value, unit, ref, given]) => {
    const f = SIM.flagOf(value, ref, given);
    return `<tr class="${f ? 'abn' : ''}"><td>${esc(test)}</td><td class="lv"><b>${esc(value)}</b>${f ? ` <em class="fl fl-${f}">${FLAG[f]}</em>` : ''}</td><td>${esc(unit || '')}</td><td>${esc(ref || '')}</td></tr>`;
  }).join('')}</tbody></table>`;
}
function resultBody(r) {
  return `${r.rows ? labTable(r.rows) : ''}${r.report ? `<p class="lrep" lang="en" dir="ltr">${esc(r.report)}</p>` : ''}${r.note ? `<p class="lnote" lang="en" dir="ltr">${esc(r.note)}</p>` : ''}`;
}
const resultHead = r => `<span class="lk-kind k-${r.kind}">${t(KLAB[r.kind])}</span><b lang="en" dir="ltr">${esc(r.name)}</b>${r.time ? `<time dir="ltr">${esc(r.time)}</time>` : ''}`;
// every result as an open card (classroom); in a case, each result opens with a click and adds its evidence
function labPanel(c, s, all) {
  const list = resultsOf(c);
  if (!list.length) return `<p class="small">${t('labNone')}</p>`;
  return `${all ? '' : `<p class="hint">${t('labHint')}</p>`}<div class="lres-list">${list.map(r => {
    if (r.pending) return `<div class="lcard pend"><div class="lcard-h">${resultHead(r)}<span class="lstate">${t('labPending')}</span></div><p class="lnote" lang="en" dir="ltr">${esc(r.pending)}</p></div>`;
    const locked = !all && (r.after || 0) > s.measured, open = all || (s.labs.includes(r.id) && !folded.has(c.id + ':' + r.id));
    const ctl = locked ? `<span class="lstate">${t('labAfter')}</span>` : all ? '' : `<button type="button" class="mini${open ? '' : ' lopen'}" data-lab="${r.id}" aria-expanded="${open}">${t(open ? 'labHide' : 'labOpen')}</button>`;
    return `<div class="lcard${open ? ' open' : ''}${locked ? ' locked' : ''}${fresh === 'lab:' + r.id ? ' new' : ''}"><div class="lcard-h">${resultHead(r)}${ctl}</div>${open ? resultBody(r) : ''}</div>`;
  }).join('')}</div><p class="small">${t('refNote')}</p>`;
}
function pane(c, s) {
  switch (s.tab) {
    case T_ASSESS: return c.id === 'noora' ? bedside(c, s) : station(c, s);
    case T_RESPOND: return s.measured ? respond(c, simOf(c), 'case') : `<div class="empty-box"><p>${t('simLocked')}</p><button class="btn ghost-btn" data-go="${T_ASSESS}" type="button">${t('backStation')}</button></div>`;
    case T_DX: return diagnose(c, s);
    default: return result(c, s);
  }
}
function speech(p, c) {
  return `${c && c.speaker ? `<span class="who">${pick(c.speaker)}</span>` : ''}<p class="ar" lang="ar" dir="rtl">${esc(p[0])}</p><p class="gloss" lang="en" dir="ltr">${esc(p[1])}</p>${p[2] ? `<p class="stage" lang="en" dir="ltr">${esc(p[2])}</p>` : ''}`;
}
function stagesFor(q, s) {
  const done = s.log.filter(([id]) => id === q.id).map(([, st]) => st);
  if (!done.includes(0)) return 0;
  if (q.follow && s.measured >= 1 && !done.includes(1)) return 1;
  if (q.follow?.repeatReply && s.measured >= 2 && done.includes(1) && !done.includes(2)) return 2;
  return -1;
}
function interview(c, s) {
  const lines = s.log.map(([id, st]) => {
    const q = c.questions.find(x => x.id === id); if (!q) return '';
    const reply = st === 0 ? q.reply : st === 1 ? q.follow.reply : q.follow.repeatReply;
    return `<div class="you"><b>${t('you')}</b>${en(q.label)}</div><div class="speech">${speech(reply, c)}</div>`;
  }).join('');
  const qs = c.questions.map(q => { const st = stagesFor(q, s);
    return `<button type="button" class="q" data-q="${q.id}" ${st < 0 ? 'disabled' : ''}>${st > 0 ? `<small>${t('askAgain')}</small>` : st < 0 ? `<small>${t('asked')}</small>` : ''}${en(q.label)}</button>`; }).join('');
  return `<p class="hint">${t('talkHint')}</p><div class="chat" id="chat"><div class="speech">${speech(c.greeting, c)}</div>${lines}</div><div class="qs">${qs}</div>`;
}
function observations(c, s) {
  const shown = s.measured + 1;
  const btn = s.measured < 2 ? `<button class="btn" id="measure" type="button">${t(s.measured ? 'measure2' : 'measure1')} <span dir="ltr">${esc(c.readings[s.measured + 1].time)}</span></button>` : `<p class="ok">${t('measuredAll')}</p>`;
  const keys = c.vitals.filter(v => v.key);
  const cur = keys.some(v => v.key === s.metric) ? s.metric : keys[0].key;
  return `<div class="obs-top">${btn}</div><div class="obs-body"><div>${vitalsTable(c, shown)}</div>
    <div><h3>${t('trend')}</h3><div class="pills" dir="ltr">${keys.map(v => `<button type="button" class="pill${v.key === cur ? ' on' : ''}" data-metric="${v.key}">${esc(v.label)}</button>`).join('')}</div>
    <div class="fig trend" id="trend" data-key="${cur}"></div></div></div><p class="small">${t('bandNote')}${c.bands ? ' ' + t('bandCase') : ''}${keys.some(v => v.key === 'glu') ? ' ' + t('bandGlu') : ''}</p>`;
}
/* ---------- evolving scenario ---------- */
const VLAB = { hr: 'HR', spo2: 'SpO₂', rr: 'RR', bp: 'BP', temp: 'Temp', glu: 'Glucose' };
const VUNIT = { hr: 'bpm', spo2: '%', rr: '/min', bp: 'mmHg', temp: '°C', glu: 'mg/dL' };
const VORDER = ['hr', 'spo2', 'rr', 'bp', 'temp', 'glu'];
const vtext = (k, v) => v == null ? '–' : k === 'bp' ? `${v[0]}/${v[1]}` : k === 'temp' ? v.toFixed(1) : String(v);
const KIND = { key: 'kKey', good: 'kGood', neutral: 'kNeutral', harm: 'kHarm' };
const ST = { better: 'stBetter', now: 'stNow', worse: 'stWorse', critical: 'stCritical' };
// stable shuffle so priority actions are not always listed first
const hash = str => [...str].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const shuffled = c => c.sim.actions.slice().sort((a, b) => hash(c.id + a.id) - hash(c.id + b.id));

function spark(c, st, k) {
  const vals = st.xs.map(x => SIM.vitalsAt(c, x)[k]); if (vals.length < 2) return '<svg class="spark" viewBox="0 0 100 24" aria-hidden="true"></svg>';
  const lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo || 1, n = SIM.limitOf(c);
  // a tick for every action, so the student sees what each decision did to the line
  const marks = st.log.filter(e => e.kind === 'act').map(e => `<line class="mk${e.unsafe || (SIM.action(c, e.id) || {}).kind === 'harm' ? ' mk-harm' : ''}" x1="${(e.t / n * 100).toFixed(1)}" x2="${(e.t / n * 100).toFixed(1)}" y1="0" y2="24"/>`).join('');
  return `<svg class="spark" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">${marks}<polyline points="${vals.map((v, i) => `${(i / n * 100).toFixed(1)},${(21 - (v - lo) / span * 18).toFixed(1)}`).join(' ')}"/></svg>`;
}
// which side of the normal range an alarming reading is on, for the monitor's alarm line
function lowHigh(c, k, v) {
  const x = Array.isArray(v) ? v[0] : v, nb = normalFor(c, k);
  return nb && x < nb[0] ? 'LOW' : 'HIGH';
}
function monitor(c, st) {
  const live = SIM.vitalsAt(c, st.x, st.t), have = Object.keys(SIM.nowAnchor(c));
  const alerts = [];
  const tile = (k, big) => {
    const cont = SIM.MONITOR.includes(k), cuff = k === 'bp', v = cont ? live[k] : cuff ? SIM.vitalsAt(c, st.xs[SIM.nibpAt(st)]).bp : st.last.v[k];
    const b = band(c, k, SIM.fmt(k, v));
    if (b >= 2 && v != null) alerts.push([b, k, v]);
    const sub = cont ? spark(c, st, k) : cuff ? `<small id="nibp-t">NIBP auto · ${SIM.clock(c, SIM.nibpAt(st))}</small>` : `<small dir="${lang === 'ar' ? 'rtl' : 'ltr'}">${t('measuredAt')} <span dir="ltr">${SIM.clock(c, st.last.t)}</span></small>`;
    return `<div class="mv mv-${k}${big ? ' big' : ''}${b >= 3 ? ' alarm' : b ? ' warn' : ''}" id="tile-${k}"><span class="ml">${k === 'hr' ? '<i class="heart" aria-hidden="true"></i>' : ''}${VLAB[k]}</span><b id="mv-${k}">${vtext(k, v)}</b><span class="mu">${VUNIT[k]}</span>${sub}</div>`;
  };
  const bigs = ['hr', 'spo2'].filter(k => have.includes(k)).map(k => tile(k, true)).join('');
  const rest = VORDER.filter(k => have.includes(k) && k !== 'hr' && k !== 'spo2').map(k => tile(k)).join('');
  const top = alerts.sort((a, b) => b[0] - a[0])[0];
  const alarm = top ? `<span class="mon-alert ${top[0] >= 3 ? 'red' : 'amber'}">${top[0] >= 3 ? 'ALARM' : 'CHECK'} · ${VLAB[top[1]]} ${lowHigh(c, top[1], top[2])}</span>` : '<span class="mon-alert ok">● MONITORING</span>';
  const rr = +(live.rr != null ? live.rr : SIM.nowAnchor(c).rr) || 0;
  const waves = [['ecg', 'II', have.includes('hr')], ['pleth', 'Pleth', have.includes('spo2')], ['resp', 'Resp', rr > 0]].filter(w => w[2])
    .map(([w, l]) => `<div class="wave w-${w}"><span>${l}</span><canvas class="wv" data-w="${w}"></canvas></div>`).join('');
  const lim = SIM.limitOf(c);
  return `<div class="monitor${top && top[0] >= 3 ? ' is-alarm' : ''}" dir="ltr" lang="en" style="--beat:${Math.max(0.3, 60 / (live.hr || 80)).toFixed(2)}s">
    <div class="mon-top"><span class="mon-clock" id="mclock">${SIM.clock(c, st.t)}</span><span class="mon-el" id="mel">+${st.t} min</span>
      <div class="mon-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${lim}" aria-valuenow="${st.t}"><i id="mbar" style="width:${st.t / lim * 100}%"></i></div><span class="mon-lim">${lim} min</span>${alarm}</div>
    <div class="mon-main"><div class="mon-waves" data-rr="${rr}" aria-hidden="true">${waves}</div><div class="mon-big">${bigs}</div></div>
    <div class="mon-grid">${rest}</div></div>`;
}
/* ---------- bedside monitor waveforms ----------
   Each trace is a pure function of time and the current rate, drawn on a canvas as a sweeping line,
   so a redraw picks up exactly where the last one was. Still picture when less motion is preferred. */
const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const WCOL = { ecg: '#7ee0a1', pleth: '#7fd3f0', resp: '#f3d27a' };
const gs = (x, m, w) => Math.exp(-0.5 * ((x - m) / w) ** 2);
function waveAt(kind, time, hr, rr, spo2) {
  if (kind === 'resp') { if (!rr) return 0; const p = 60 / rr; return 0.5 - 0.5 * Math.cos(2 * Math.PI * (((time % p) + p) % p) / p); }
  if (!hr) return 0;
  const P = 60 / hr, k = Math.min(1, P / 0.62);
  if (kind === 'ecg') {
    const x = ((time % P) + P) % P;
    return 0.12 * gs(x, 0.08 * k, 0.022 * k) - 0.1 * gs(x, 0.165 * k, 0.008) + gs(x, 0.18 * k, 0.009) - 0.26 * gs(x, 0.198 * k, 0.01) + 0.28 * gs(x, 0.37 * k, 0.045 * k);
  }
  const x = (((time - 0.2) % P) + P) % P, amp = spo2 < 90 ? 0.55 : spo2 < 94 ? 0.8 : 1;
  return amp * (gs(x, 0.13 * k, 0.055 * k) + 0.36 * gs(x, 0.33 * k, 0.06 * k));
}
function paintWave(cv, kind, now, hr, rr, spo2, still) {
  const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const g = cv.getContext('2d'); if (!g) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const win = (kind === 'resp' ? 12 : 5) * (W < 520 ? 0.7 : 1), cur = still ? W : (now % win) / win * W, gap = still ? 0 : 16;
  const [lo, hi] = kind === 'ecg' ? [-0.32, 1.05] : [-0.05, 1.1];
  const y = v => H - 5 - (v - lo) / (hi - lo) * (H - 10);
  g.strokeStyle = WCOL[kind]; g.lineWidth = 1.8; g.lineJoin = 'round'; g.shadowColor = WCOL[kind]; g.shadowBlur = 6;
  g.beginPath(); let pen = false;
  for (let px = 0; px <= W; px++) {
    const ahead = (px - cur + W) % W;
    if (!still && ahead > 0 && ahead < gap) { pen = false; continue; }
    const v = waveAt(kind, now - ((cur - px + W) % W) / W * win, hr, rr, spo2);
    if (pen) g.lineTo(px, y(v)); else g.moveTo(px, y(v));
    pen = true;
  }
  g.stroke();
  if (!still) { g.shadowBlur = 10; g.fillStyle = '#fff'; g.beginPath(); g.arc(Math.min(cur, W - 2), y(waveAt(kind, now, hr, rr, spo2)), 2.4, 0, 7); g.fill(); }
}
let waveRAF = 0;
function startWaves() { cancelAnimationFrame(waveRAF); waveRAF = requestAnimationFrame(waveFrame); }
function waveFrame(ms) {
  waveRAF = 0;
  const cvs = document.querySelectorAll('canvas.wv'); if (!cvs.length) return;
  const read = id => { const el = document.getElementById(id); const n = el ? parseFloat(el.textContent) : NaN; return Number.isFinite(n) ? n : 0; };
  const still = reduceMotion(), box = cvs[0].closest('.mon-waves');
  const hr = read('mv-hr'), spo2 = read('mv-spo2') || 98, rr = box ? +box.dataset.rr || 0 : 0;
  cvs.forEach(cv => paintWave(cv, cv.dataset.w, still ? 3 : ms / 1000, hr, rr, spo2, still));
  if (!still) waveRAF = requestAnimationFrame(waveFrame);
}
window.addEventListener('resize', () => { if (reduceMotion()) startWaves(); });
function timeline(c, st) {
  const row = (e, cls, body, lang) => `<li class="${cls}"><time dir="ltr">${SIM.clock(c, e.t)}</time><span${lang ? ` lang="${lang}" dir="ltr"` : ''}>${body}</span></li>`;
  return `<ol class="tl">${st.log.map(e => {
    if (e.kind === 'act') { const a = SIM.action(c, e.id); const res = e.unsafe ? a.unsafe && a.unsafe.result : a.result;
      return row(e, 'tl-act', `${esc(a.label)}${res ? `<em>${esc(res)}</em>` : ''}`, 'en'); }
    if (e.kind === 'obs') return row(e, 'tl-obs', `<b>${t('twObs')}</b> <span lang="en" dir="ltr">${VORDER.filter(k => e.v[k] != null).map(k => `${VLAB[k]} ${esc(SIM.fmt(k, e.v[k]))}`).join(' · ')}</span>`);
    if (e.kind === 'event') return row(e, 'tl-ev', esc(SIM.action(c, e.id).event), 'en');
    if (e.kind === 'alarm') return row(e, 'tl-alarm', esc((c.sim.events.find(x => x.id === e.id) || {}).text || ''), 'en');
    if (e.kind === 'lab') { const l = SIM.labOf(c, e.id); const ab = SIM.labAt(c, l, e.x).filter(r => r[4]);
      return row(e, 'tl-lab', `<b>${t('twLab')}</b> <span lang="en" dir="ltr">${esc(l.name)}${ab.length ? `: ${ab.map(r => `${esc(r[0])} ${esc(r[1])} ${FLAG[r[4]].slice(0, 1)}`).join(' · ')}` : ''}</span>`); }
    if (e.kind === 'wait') return row(e, 'tl-mut', t('twWait'));
    if (e.kind === 'handover') return row(e, 'tl-mut', t('twHand'));
    if (e.kind === 'end') return row(e, 'tl-end', t('twEnd'));
    return '';
  }).reverse().join('')}</ol>`;
}
function careBlock(c, st, full) {
  const o = SIM.outcome(c, st);
  const bars = [['cKey', o.key, 45], ['cPatient', o.patient, 25], ['cEval', o.evaluation, 15], ['cSafety', o.safety, 15]];
  let html = `<div class="res-top care"><div class="dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="d0"/><circle cx="60" cy="60" r="50" class="d1" pathLength="100" stroke-dasharray="${o.total} 100"/></svg><b>${num(o.total)}</b><span>${t('of')} ${num(100)}</span></div>
    <div class="bars"><p class="st-chip st-${o.status}">${t('patientNow')}: <b>${t(ST[o.status])}</b></p>${bars.map(([k, v, m]) => `<div class="bar"><span>${t(k)}</span><div class="track"><i style="width:${v / m * 100}%"></i></div><b>${num(v)}/${num(m)}</b></div>`).join('')}</div></div>`;
  if (!full) return html;
  const done = st.log.filter(e => e.kind === 'act').map(e => {
    const a = SIM.action(c, e.id); const tm = o.timing.find(x => x.id === a.id);
    const kind = e.unsafe ? 'harm' : a.kind;
    const note = e.unsafe ? t('unsafeNow') : tm && tm.late ? t('lateKey') : '';
    return `<li class="rv k-${kind}"><div class="rv-h"><time dir="ltr">${SIM.clock(c, e.t)}</time><b lang="en" dir="ltr">${esc(a.label)}</b><em class="kchip">${t(KIND[kind])}${note ? ` · ${note}` : ''}</em></div><p lang="en" dir="ltr">${esc(e.unsafe ? a.unsafe.why : a.why)}</p></li>`;
  }).join('');
  const missed = c.sim.actions.filter(a => a.kind === 'key' && !SIM.did(st, a.id)).map(a => `<li class="rv miss"><div class="rv-h"><b lang="en" dir="ltr">${esc(a.label)}</b><em class="kchip">${t('missedKey')}</em></div><p lang="en" dir="ltr">${esc(a.why)}</p></li>`).join('');
  return html + `<h3>${t('debrief')}</h3><ul class="rvs">${missed}${done}</ul><p class="small">${t('simNote')}</p>`;
}
// what the last step did: each monitored reading before and after, marked by whether it moved toward or away from normal
const cmdName = (c, cmd) => cmd === 'obs' ? t('reassess') : cmd === 'wait' ? t('wait5') : cmd === 'end' ? t('endSim') : cmd.slice(0, 4) === 'lab:' ? (SIM.labOf(c, cmd.slice(4)) || {}).name : (SIM.action(c, cmd) || {}).label;
function sinceLast(c, st) {
  const p = st.prev; if (!p) return '';
  const a = SIM.vitalsAt(c, p.x), z = SIM.vitalsAt(c, st.x);
  // the direction now comes from what is acting on the patient at this minute (illness plus every care effect that has started)
  const rate = st.ended ? st.x - p.x : SIM.rateAt(c, st), dir = rate < -0.004 ? 'better' : rate > 0.004 ? 'worse' : 'same';
  const help = st.ended ? [] : st.fx.filter(f => f.event && f.from > st.t);
  const chips = ['hr', 'spo2', 'rr', 'bp'].filter(k => z[k] != null && a[k] != null).map(k => {
    const ba = band(c, k, SIM.fmt(k, a[k])), bz = band(c, k, SIM.fmt(k, z[k]));
    const va = Array.isArray(a[k]) ? a[k][0] : a[k], vz = Array.isArray(z[k]) ? z[k][0] : z[k];
    const cls = bz < ba ? 'good' : bz > ba ? 'bad' : 'flat', arrow = vz > va ? '▲' : vz < va ? '▼' : '=';
    return `<span class="dch ${cls}"><b>${VLAB[k]}</b> ${vtext(k, a[k])} → <b>${vtext(k, z[k])}</b> <i aria-hidden="true">${arrow}</i></span>`;
  }).join('');
  return `<div class="since tr-${dir}" id="since"><div class="since-h"><span>${t('sinceH')}</span><small lang="en" dir="ltr">${esc(cmdName(c, p.cmd) || '')} · ${SIM.clock(c, p.t)}–${SIM.clock(c, st.t)}</small><span class="trn">${t('trNow')}: <b>${t({ better: 'trBetter', worse: 'trWorse', same: 'trSame' }[dir])}</b></span></div><div class="dchs" dir="ltr" lang="en">${chips}</div>
    ${help.length ? `<p class="since-help">${t('helpDue')} <span dir="ltr">${SIM.clock(c, Math.min(...help.map(f => f.from)))}</span></p>` : ''}</div>`;
}
// repeat tests and action results during the scenario: the last three samples of each test side by side
function simResults(c, st) {
  const labs = (c.sim.labs || []).map(l => {
    const runs = st.log.filter(e => e.kind === 'lab' && e.id === l.id).slice(-3); if (!runs.length) return '';
    const vals = runs.map(e => SIM.labAt(c, l, e.x));
    return `<div class="lcard open sim-l"><div class="lcard-h"><span class="lk-kind k-lab">${t('kLab')}</span><b lang="en" dir="ltr">${esc(l.name)}</b></div>
      <table class="lres" lang="en" dir="ltr"><thead><tr><th>${t('thTest')}</th>${runs.map((e, i) => `<th class="${i === runs.length - 1 ? 'now' : ''}">${SIM.clock(c, e.t)}</th>`).join('')}<th>${t('thRef')}</th></tr></thead>
      <tbody>${l.rows.map(([test, unit, ref], r) => `<tr><td>${esc(test)}${unit ? ` <small>${esc(unit)}</small>` : ''}</td>${vals.map((v, i) => { const f = v[r][4]; return `<td class="lv${i === vals.length - 1 ? ' now' : ''}${f ? ' abn' : ''}"><b>${esc(v[r][1])}</b>${f ? ` <em class="fl fl-${f}">${FLAG[f]}</em>` : ''}</td>`; }).join('')}<td>${esc(ref)}</td></tr>`).join('')}</tbody></table>
      ${l.note ? `<p class="lnote" lang="en" dir="ltr">${esc(l.note)}</p>` : ''}</div>`;
  }).join('');
  const reps = st.log.filter(e => e.kind === 'act' && !e.unsafe && (SIM.action(c, e.id) || {}).report).map(e => {
    const r = SIM.action(c, e.id).report;
    return `<div class="lcard open"><div class="lcard-h">${resultHead(Object.assign({}, r, { time: SIM.clock(c, e.t + (SIM.action(c, e.id).min || 1)) }))}</div>${resultBody(r)}</div>`;
  }).join('');
  return labs || reps ? `<section class="sim-res"><h3>${t('labsResH')}</h3><div class="lres-list">${reps}${labs}</div></section>` : '';
}
function respond(c, st, mode) {
  const b = SIM.bucket(st.x);
  const head = `<p class="hint">${t(mode === 'class' ? 'classSimNote' : 'simIntro')}</p>${monitor(c, st)}${sinceLast(c, st)}
    <p class="look st-${b}" lang="en" dir="ltr">${esc(c.sim.look[b])}</p><div class="speech">${speech(c.sim.say[b], c)}</div>${simResults(c, st)}`;
  const tests = (c.sim.labs || []).length ? `<h3>${t('labsActH')}</h3><div class="acts tests">${c.sim.labs.map(l => `<button type="button" class="act test" data-sim="lab:${l.id}"><span lang="en" dir="ltr">${esc(l.label)}</span><span class="cost">${num(l.min)} ${t('min')}</span></button>`).join('')}</div>` : '';
  const body = st.ended
    ? careBlock(c, st, true) + `<div class="row">${mode === 'case' ? `<button class="btn" data-go="${T_DX}" type="button">${t('toDx')}</button>` : ''}<button class="btn ghost-btn" id="replaySim" type="button">${t('replaySim')}</button></div>`
    : `<h3>${t('actionsH')}</h3><div class="acts">${shuffled(c).map(a => {
        const e = st.log.find(x => x.kind === 'act' && x.id === a.id); const off = e || !SIM.available(c, st, a);
        return `<button type="button" class="act${e ? ' done' : ''}" data-sim="${a.id}" ${off ? 'disabled' : ''}>${e ? `<small dir="ltr">✓ ${SIM.clock(c, e.t)}</small>` : ''}<span lang="en" dir="ltr">${esc(a.label)}</span><span class="cost">${num(a.min)} ${t('min')}</span></button>`;
      }).join('')}</div>${tests}
      <div class="uni"><button type="button" class="btn ghost-btn" data-sim="obs">${t('reassess')} · ${num(SIM.UNIVERSAL.obs)} ${t('min')}</button><button type="button" class="btn ghost-btn" data-sim="wait">${t('wait5')}</button><button type="button" class="btn" data-sim="end">${t('endSim')}</button></div><p class="small">${t('endHint')}</p>`;
  const tl = st.log.length ? `<h3>${t('timelineH')}</h3>${timeline(c, st)}` : '';
  // in a case, the monitor stays in view beside the actions while the scenario runs
  return mode === 'case' && !st.ended ? `<div class="resp"><div class="resp-mon">${head}</div><div class="resp-act">${body}${tl}</div></div>` : head + body + tl;
}
// run a command and play the minutes on the monitor before redrawing
let simBusy = false;
function simStep(c, st, cmd, persist, redraw) {
  if (simBusy) return;
  const frames = SIM.run(c, st, cmd); if (!frames) return;
  persist();
  if (!frames.length || reduceMotion()) { redraw(); return; }
  simBusy = true; document.querySelectorAll('[data-sim]').forEach(x => { x.disabled = true; });
  const here = location.hash, step = Math.max(60, Math.min(220, 1800 / frames.length));
  const put = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  let i = 0;
  const tick = () => {
    if (location.hash !== here) { simBusy = false; return; }
    const f = frames[i++]; const v = SIM.vitalsAt(c, f.x, f.t);
    put('mclock', SIM.clock(c, f.t)); put('mel', `+${f.t} min`);
    const bar = document.getElementById('mbar'); if (bar) bar.style.width = `${f.t / SIM.limitOf(c) * 100}%`;
    SIM.MONITOR.forEach(k => {
      if (v[k] == null) return; put('mv-' + k, vtext(k, v[k]));
      const tile = document.getElementById('tile-' + k), b = band(c, k, SIM.fmt(k, v[k]));
      if (tile) { tile.classList.toggle('alarm', b >= 3); tile.classList.toggle('warn', b > 0 && b < 3); }
    });
    if (f.t % SIM.NIBP === 0 && v.bp) { put('mv-bp', vtext('bp', v.bp)); put('nibp-t', `NIBP auto · ${SIM.clock(c, f.t)}`);
      const tile = document.getElementById('tile-bp'), b = band(c, 'bp', SIM.fmt('bp', v.bp)); if (tile) { tile.classList.toggle('alarm', b >= 3); tile.classList.toggle('warn', b > 0 && b < 3); } }
    const box = document.querySelector('.mon-waves'); if (box && v.rr != null) box.dataset.rr = v.rr;
    const mon = document.querySelector('.monitor'); if (mon && v.hr) mon.style.setProperty('--beat', `${Math.max(0.3, 60 / v.hr).toFixed(2)}s`);
    if (i < frames.length) setTimeout(tick, step); else { simBusy = false; redraw(); }
  };
  tick();
}

/* ---------- NANDA-I statements ---------- */
// problem-focused: label, related to (etiology), as evidenced by (defining characteristics)
// risk: label, as evidenced by risk factors (no related factor and no signs, because the problem has not happened yet)
const isRisk = d => /^Risk for /.test(d.label);
function statement(c, d, ev, rf, head, id) {
  const risk = isRisk(d), gap = '<span class="gap">…</span>';
  return `<div class="nanda${id ? '' : ' ref'}"${id ? ` data-st="${id}"` : ''}>${head ? `<b class="nh">${t(head)}</b>` : ''}<div lang="en" dir="ltr"><span class="ntype">${risk ? 'Risk diagnosis' : 'Problem-focused diagnosis'}</span>
    <p><b>${esc(d.label)}</b>${risk ? '' : ` <i>related to</i> <span class="rf">${rf ? esc(rf) : gap}</span>`} <i>as evidenced by${risk ? ' risk factors' : ''}</i>${ev.length ? ':' : ` ${gap}`}</p>
    ${ev.length ? `<ul>${ev.map(k => `<li>${esc(c.evidence[k])}</li>`).join('')}</ul>` : ''}</div></div>`;
}
function diagnose(c, s) {
  const cand = c.diagnoses.filter(d => !s.order.includes(d.id)).map(d => `<li><span>${en(d.label)}</span><button type="button" class="mini" data-add="${d.id}">+ ${t('add')}</button></li>`).join('');
  const list = s.order.map((id, i) => {
    const d = c.diagnoses.find(x => x.id === id); const mine = s.links[id] || [];
    const chips = s.found.length ? s.found.map(k => `<button type="button" class="chip${mine.includes(k) ? ' on' : ''}" data-link="${id}" data-code="${k}" aria-pressed="${mine.includes(k)}">${en(c.evidence[k])}</button>`).join('') : `<p class="small">${t('noFound')}</p>`;
    return `<li class="rank${fresh === 'add:' + id ? ' new' : ''}"><div class="rank-h"><span class="n">${num(i + 1)}</span><b>${en(d.label)}</b>
      <span class="ctl"><button type="button" class="mini" data-mv="${id}" data-d="-1" ${i ? '' : 'disabled'} aria-label="${t('up')}">▲</button><button type="button" class="mini" data-mv="${id}" data-d="1" ${i < s.order.length - 1 ? '' : 'disabled'} aria-label="${t('down')}">▼</button><button type="button" class="mini" data-rm="${id}" aria-label="${t('remove')}">✕</button></span></div>
      ${statement(c, d, mine, s.rt[id], 'yourStmt', id)}
      ${isRisk(d) ? '' : `<label class="lab rt-lab" for="rt-${id}">${t('relatedTo')}</label><input type="text" class="rt" id="rt-${id}" data-rt="${id}" maxlength="200" lang="en" dir="ltr" autocomplete="off" placeholder="${t('relatedPh')}" value="${esc(s.rt[id] || '')}">`}
      <details data-dx="${id}" ${s.openDx === id || !mine.length ? 'open' : ''}><summary>${t('linkFindings')} <span class="cnt">${num(mine.length)} ${t('linked')}</span></summary><div class="chips">${chips}</div></details></li>`;
  }).join('');
  const need = missing(c, s);
  return `<p class="small nanda-hint">${t('nandaHint')}</p><div class="dx"><section><h3>${t('candidates')}</h3><ul class="cand">${cand || ''}</ul></section>
    <section><h3>${t('yourList')}</h3>${s.order.length ? `<ol class="ranks">${list}</ol>` : `<p class="empty-box">${t('listEmpty')}</p>`}
    <label for="why" class="lab">${t('reasoning')}</label><textarea id="why" rows="3" maxlength="1200" placeholder="${t('reasoningPh')}">${esc(s.why)}</textarea>
    ${need.length ? `<div class="need"><b>${t('needs')}</b><ul>${need.map(k => `<li>${t(k)}</li>`).join('')}</ul></div>` : ''}
    <button class="btn" id="submit" type="button" ${need.length ? 'disabled' : ''}>${t('submit')}</button></section></div>`;
}
// the reference ranking: the first priority, then every other diagnosis the evidence supports, in case order
const refOrderOf = c => [c.diagnoses.find(d => d.id === c.first), ...c.diagnoses.filter(d => d.links.length && d.id !== c.first)];
function result(c, s) {
  if (!s.submitted) return `<p class="empty-box">${t('notYet')}</p>`;
  const r = score(c, s);
  const bars = [['sel', r.sel, 30], ['pri', r.pri, 40], ['evi', r.evi, 30]];
  const weakest = bars.slice().sort((a, b) => a[1] / a[2] - b[1] / b[2] || ['pri', 'sel', 'evi'].indexOf(a[0]) - ['pri', 'sel', 'evi'].indexOf(b[0]))[0];
  const supported = c.diagnoses.filter(d => d.links.length);
  const refOrder = refOrderOf(c);
  const rows = s.order.map((id, i) => {
    const d = c.diagnoses.find(x => x.id === id); const mine = s.links[id] || [];
    const good = mine.filter(k => d.links.includes(k)), bad = mine.filter(k => !d.links.includes(k));
    const left = d.links.filter(k => !mine.includes(k) && s.found.includes(k));
    const list = (h, a, cls) => a.length ? `<div class="lk ${cls}"><b>${t(h)}</b><ul lang="en" dir="ltr">${a.map(k => `<li>${esc(c.evidence[k])}</li>`).join('')}</ul></div>` : '';
    return `<li class="rv ${d.links.length ? 'yes' : 'no'}"><div class="rv-h"><span class="n">${num(i + 1)}</span><b>${en(d.label)}</b><em>${t(d.links.length ? 'supported' : 'notSupported')}</em></div>
      <p lang="en" dir="ltr">${esc(d.review)}</p>${list('matched', good, 'g')}${list('unrelated', bad, 'r')}${list('missedFindings', left, 'm')}
      ${s.rt[id] && !isRisk(d) ? `<div class="lk"><b>${t('yourRt')}</b><p lang="en" dir="ltr">related to ${esc(s.rt[id])}</p></div>` : ''}${d.links.length ? statement(c, d, d.links, d.rf, 'refStmt') : ''}</li>`;
  }).join('');
  const missed = supported.filter(d => !s.order.includes(d.id));
  const hist = s.attempts.map(a => `<span title="${esc(a.date)}">${num(a.total)}</span>`).join('');
  return `<div class="res-top"><div class="dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="d0"/><circle cx="60" cy="60" r="50" class="d1" pathLength="100" stroke-dasharray="${r.total} 100"/></svg><b>${num(r.total)}</b><span>${t('of')} ${num(100)}</span></div>
    <div class="bars">${bars.map(([k, v, m]) => `<div class="bar"><span>${t(k)}</span><div class="track"><i style="width:${v / m * 100}%"></i></div><b>${num(v)}/${num(m)}</b></div>`).join('')}<p class="tip">${t({ sel: 'tipSel', pri: 'tipPri', evi: 'tipEvi' }[weakest[0]])}</p></div></div>
    <div class="cmp"><div><h3>${t('yours')}</h3><ol lang="en" dir="ltr">${s.order.map(id => `<li class="${id === c.first ? 'hit' : ''}">${en(c.diagnoses.find(d => d.id === id).label)}</li>`).join('')}</ol></div>
    <div><h3>${t('reference')}</h3><ol lang="en" dir="ltr">${refOrder.map(d => `<li class="${d.id === c.first ? 'hit' : ''}">${en(d.label)}</li>`).join('')}</ol></div></div>
    <ul class="rvs">${rows}</ul>
    ${missed.length ? `<h3>${t('missed')}</h3><ul class="rvs">${missed.map(d => `<li class="rv miss"><div class="rv-h"><b>${en(d.label)}</b></div><p lang="en" dir="ltr">${esc(d.review)}</p>${statement(c, d, d.links, d.rf, 'refStmt')}</li>`).join('')}</ul>` : ''}
    <h3>${t('rationale')}</h3><p class="rat" lang="en" dir="ltr">${esc(c.rationale)}</p>
    <h3>${t('sources')}</h3><ul class="srcs">${c.sources.map(([n, u]) => (/^https:\/\//.test(u) ? `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${en(n)}</a></li>` : '')).join('')}</ul>
    <h2 class="care-h">${t('careH')}</h2>${simOf(c).ended ? careBlock(c, simOf(c), false) : `<p class="empty-box">${t('careNotYet')}</p>`}
    ${s.attempts.length > 1 ? `<p class="small">${t('attempts')}: <span class="hist">${hist}</span></p>` : ''}
    <p class="small">${t('scoreNote')}</p>
    <div class="row"><button class="btn" id="revise" type="button">${t('revise')}</button><button class="btn ghost-btn" id="restart" type="button">${t('restart')}</button></div>`;
}

function afterPane(c, s) {
  const tr = $('#trend');
  if (trendObserver) trendObserver.disconnect();
  if (tr) { trendObserver = new ResizeObserver(() => drawTrend(tr, c, tr.dataset.key, s.measured + 1)); trendObserver.observe(tr); }
  const chat = $('#chat'); if (chat) chat.scrollTop = chat.scrollHeight;
  startWaves();
}
function rerender(c, keepScroll) {
  const y = window.scrollY; caseView(c); if (keepScroll) window.scrollTo(0, y);
  if (keepScroll === 'step') { // a new step starts at its top, under the sticky bars
    const steps = document.querySelector('.steps'), work = document.querySelector('.work');
    if (steps && work) { const top = work.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(steps).top) || 0); if (window.scrollY > top) window.scrollTo(0, top); }
  }
}

/* ---------- classroom ---------- */
let slide = 0;
const classSims = {}; // classroom runs are not saved
const classSim = c => classSims[c.id] || (classSims[c.id] = SIM.start(c));
function classPick() {
  app.innerHTML = header('class') + `<section class="band"><div class="wrap"><h1 class="pg">${t('clsTitle')}</h1><p class="lead">${t('eduText')}</p>
    <div class="cards">${CASES.map(c => `<article class="card" data-dept="${c.dept}"><a href="#class-${c.id}" class="card-img"><img src="${imgOf(c)}" alt="" loading="lazy"></a><div class="card-body"><h3>${en(c.title)}</h3><p class="meta">${pick(c.name)} · ${pick(c.setting)} · <span class="lvl lv${c.lv}">${pick(c.level)}</span></p>
    <div class="card-foot"><a class="btn" href="#class-${c.id}">${t('present')}</a></div></div></article>`).join('')}</div></div></section>` + footer();
}
function classView(c) {
  const names = t('slides'); slide = Math.max(0, Math.min(names.length - 1, slide));
  const all = c.readings.length;
  const body = [
    () => `<div class="sl-cover"><img src="${imgOf(c)}" alt=""><div><h1>${en(c.title)}</h1><p class="meta">${pick(c.name)} · ${ageText(c)} · ${pick(c.setting)} · ${pick(c.level)}</p><p class="sl-txt" lang="en" dir="ltr">${esc(c.briefing)}</p><div class="speech big">${speech(c.greeting, c)}</div></div></div>`,
    () => `<div class="chart sl-chart">${[['history', c.chart.history], ['meds', c.chart.medication], ['handover', c.chart.handover]].map(([k, l]) => `<section><h3>${t(k)}</h3><ul lang="en" dir="ltr">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div>
      ${resultsOf(c).length ? `<h2 class="sl-lab-h">${t('labH')}</h2><div class="sl-lab">${labPanel(c, null, true)}</div>` : ''}`,
    () => `${vitalsTable(c, all)}<div class="fig trend" id="trend" data-key="${c.vitals.find(v => v.key).key}"></div>`,
    () => `<div class="chat sl-chat">${c.questions.map(q => `<div class="you"><b>${t('you')}</b>${en(q.label)}</div><div class="speech">${speech(q.reply, c)}</div>${q.follow ? `<div class="you"><b>${t('askAgain')}</b>${en(q.label)}</div><div class="speech">${speech(q.follow.reply, c)}</div>` : ''}`).join('')}</div>`,
    () => `<div class="sl-sim">${respond(c, classSim(c), 'class')}</div>`,
    () => summary(c),
  ][slide]();
  app.innerHTML = `<div class="present"><div class="sl-bar"><a href="#class" class="link">✕ ${t('clsTitle')}</a><div class="dots">${names.map((n, i) => `<button type="button" class="dot${i === slide ? ' on' : ''}" data-slide="${i}">${n}</button>`).join('')}</div><span class="settings">${themeButton()}<button type="button" id="lang" class="ghost">${t('other')}</button></span></div>
    <div class="sl">${body}</div>
    <div class="sl-nav"><button class="btn ghost-btn" id="prev" type="button" ${slide ? '' : 'disabled'}>${t('prev')}</button><span>${num(slide + 1)} / ${num(names.length)}</span><button class="btn" id="next" type="button" ${slide < names.length - 1 ? '' : 'disabled'}>${t('next')}</button></div></div>`;
  const tr = $('#trend'); if (trendObserver) trendObserver.disconnect();
  if (tr) { trendObserver = new ResizeObserver(() => drawTrend(tr, c, tr.dataset.key, all)); trendObserver.observe(tr); }
  startWaves();
}

// the last slide: the reference ranking and the reference actions of the response scenario
// each half of the summary stays hidden until the educator reveals it, so the class answers first
let shown = { rank: false, acts: false };
const veil = (part, h, body) => shown[part]
  ? `<section><div class="sum-h"><h2>${t(h)}</h2><button type="button" class="btn ghost-btn mini-btn" data-reveal="${part}">${t('hideIt')}</button></div>${body()}</section>`
  : `<section><h2>${t(h)}</h2><div class="sum-veil"><p class="sl-txt">${t(part === 'rank' ? 'askRank' : 'askActs')}</p><button type="button" class="btn" data-reveal="${part}">${t(part === 'rank' ? 'revealRank' : 'revealActs')}</button></div></section>`;
function summary(c) {
  const ref = refOrderOf(c), unsup = c.diagnoses.filter(d => !d.links.length);
  const rank = () => ref.map((d, i) => `<li class="rv"><div class="rv-h"><span class="n">${num(i + 1)}</span><b>${en(d.label)}</b></div>
    ${statement(c, d, d.links, d.rf)}<p lang="en" dir="ltr">${esc(d.review)}</p></li>`).join('');
  const acts = kind => c.sim.actions.filter(a => a.kind === kind);
  const ideal = a => a.ideal != null ? a.ideal : 5; // same default as the engine
  const act = (a, i) => `<li class="rv k-${a.kind}"><div class="rv-h">${i != null ? `<span class="n">${num(i + 1)}</span>` : ''}<b lang="en" dir="ltr">${esc(a.label)}</b>${a.kind === 'key' ? `<em class="kchip">${t('within')} ${num(ideal(a))} ${t('min')}</em>` : ''}</div>
    <p lang="en" dir="ltr">${esc(a.why)}</p>${a.unsafe ? `<div class="lk r"><b>${t('unsafeLater')}</b><p lang="en" dir="ltr">${esc(a.unsafe.why)}</p></div>` : ''}</li>`;
  const group = (h, list, numbered) => list.length ? `<h3>${t(h)}</h3><ul class="rvs">${list.map((a, i) => act(a, numbered ? i : null)).join('')}</ul>` : '';
  return `<div class="sl-sum"><h1>${t('sumTitle')}</h1><p class="sl-txt">${t('sumText')}</p>
    <div class="sum-cols">${veil('rank', 'sumRank', () => `<ol class="rvs">${rank()}</ol><p class="rat" lang="en" dir="ltr">${esc(c.rationale)}</p>
      <h3>${t('sumNotSup')}</h3><ul class="rvs">${unsup.map(d => `<li class="rv no"><div class="rv-h"><b>${en(d.label)}</b></div><p lang="en" dir="ltr">${esc(d.review)}</p></li>`).join('')}</ul>`)}
    ${veil('acts', 'sumActs', () => `${group('sumKey', acts('key').sort((a, b) => ideal(a) - ideal(b)), true)}${group('sumGood', acts('good'))}${group('sumNeutral', acts('neutral'))}${group('sumHarm', acts('harm'))}
      <p class="small">${t('simNote')}</p>`)}</div></div>`;
}

/* ---------- routing & events ---------- */
function route(animate) {
  const h = location.hash.slice(1);
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = 'NurseShift';
  const [kind, id] = h.split('-');
  if (h !== 'case-noora') roomPanel = '';
  const c = CASES.find(x => x.id === id);
  if (window.NightShift) window.NightShift.unmount();
  if (kind === 'night' && window.NightShift) { app.innerHTML = header('night') + '<main class="night-main"></main>' + footer(); window.NightShift.mount(app.querySelector('.night-main'), lang); }
  else if (kind === 'case' && c) caseView(c);
  else if (kind === 'cases') casesView();
  else if (kind === 'class' && c) classView(c);
  else if (kind === 'class') classPick();
  else home();
  if (animate !== false) { // fallback page entrance when view transitions are not available
    app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
    clearTimeout(enterTimer); enterTimer = setTimeout(() => app.classList.remove('enter'), 900);
  }
}
let enterTimer = 0;
// page changes cross-fade with the View Transitions API where the browser has it
function swap(fn) {
  if (document.startViewTransition && !reduceMotion()) { try { document.startViewTransition(() => fn(false)); return; } catch (e) {} }
  fn(true);
}
let lastRoute = '';
window.addEventListener('hashchange', () => {
  const h = location.hash; const base = h.split('-').slice(0, 2).join('-');
  if (base !== lastRoute) { slide = 0; shown = { rank: false, acts: false }; Object.keys(classSims).forEach(k => delete classSims[k]); }
  lastRoute = base; swap(a => { route(a); window.scrollTo(0, 0); });
});
const current = () => CASES.find(x => x.id === location.hash.slice(1).split('-')[1]);

document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-go]'); if (!b) return;
  const c = current(); const s = c && getState(c);
  const view = location.hash.slice(1).split('-')[0];
  if (b.id === 'theme') { skin = skin === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('nurseshift-theme', skin); } catch (e) {} applySkin(); b.setAttribute('aria-pressed', skin === 'dark'); return; }
  if (b.id === 'lang') { lang = lang === 'ar' ? 'en' : 'ar'; store.set('ns.lang', lang); swap(a => route(a)); return; }
  if (b.id === 'resetAll') {
    if (b.dataset.sure) { CASES.forEach(x => { store.del('ns.case.' + x.id); delete states[x.id]; delete sims[x.id]; }); route(); }
    else { b.dataset.sure = 1; b.textContent = t('resetSure'); }
    return;
  }
  if (b.dataset.fdept || b.dataset.flv) {
    if (b.dataset.fdept) filt.dept = b.dataset.fdept === 'all' || DEPTS.includes(b.dataset.fdept) ? b.dataset.fdept : 'all';
    if (b.dataset.flv) filt.lv = b.dataset.flv === 'all' ? 'all' : [1, 2, 3].includes(+b.dataset.flv) ? +b.dataset.flv : 'all';
    store.set('ns.filter', filt); const y = scrollY; casesView(); scrollTo(0, y); return;
  }
  if (view === 'case' && c) {
    if (c.id === 'noora' && b.dataset.room) {
      roomPanel = b.dataset.room === 'classic' ? '' : b.dataset.room;
      rerender(c, 'step');
      const target = roomPanel ? $('.room .panel:not([hidden])') : $('.room-switch');
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest' });
      }
      return;
    }
    if (b.dataset.tab || b.dataset.go) { s.tab = Math.min(TABS - 1, Math.max(0, Math.floor(+(b.dataset.tab || b.dataset.go)) || 0)); save(c); rerender(c, 'step'); return; }
    if (b.id === 'openChart') { s.chart = true; discover(s, c.chart.evidence); fresh = 'p-chart'; }
    else if (b.dataset.q) { const q = c.questions.find(x => x.id === b.dataset.q); const st = stagesFor(q, s); if (st < 0) return;
      s.log.push([q.id, st]); discover(s, st === 0 ? q.evidence : st === 1 ? q.follow.evidence : []); fresh = 'p-talk'; }
    else if (b.dataset.lab) { const r = resultsOf(c).find(x => x.id === b.dataset.lab); if (!r || r.pending || (r.after || 0) > s.measured) return;
      const key = c.id + ':' + r.id;
      if (!s.labs.includes(r.id)) { s.labs.push(r.id); discover(s, r.evidence || []); fresh = 'lab:' + r.id; }
      else if (folded.has(key)) { folded.delete(key); fresh = 'lab:' + r.id; } else { folded.add(key); fresh = 'p-lab'; } }
    else if (b.id === 'measure') { if (s.measured < 2) { s.measured++; discover(s, c.readings[s.measured].evidence); fresh = 'p-obs'; } }
    else if (b.dataset.metric) { s.metric = b.dataset.metric; fresh = 'p-obs'; }
    else if (b.dataset.add) { fresh = 'add:' + b.dataset.add; s.order.push(b.dataset.add); s.openDx = b.dataset.add; s.links[b.dataset.add] = s.links[b.dataset.add] || []; }
    else if (b.dataset.rm) { s.order = s.order.filter(x => x !== b.dataset.rm); delete s.links[b.dataset.rm]; delete s.rt[b.dataset.rm]; }
    else if (b.dataset.mv) { const i = s.order.indexOf(b.dataset.mv), j = i + +b.dataset.d; if (j < 0 || j >= s.order.length) return; [s.order[i], s.order[j]] = [s.order[j], s.order[i]]; }
    else if (b.dataset.link) { s.openDx = b.dataset.link; const l = s.links[b.dataset.link] = s.links[b.dataset.link] || []; const k = b.dataset.code; const i = l.indexOf(k); i < 0 ? l.push(k) : l.splice(i, 1); }
    else if (b.dataset.sim) { const st = simOf(c); simStep(c, st, b.dataset.sim, () => { s.sim = st.cmds.slice(); reportEvidence(c, s, st); save(c); }, () => rerender(c, true)); return; }
    else if (b.id === 'replaySim') { s.sim = []; delete sims[c.id]; }
    else if (b.id === 'submit') { if (missing(c, s).length) return; s.submitted = true; const r = score(c, s); const st = simOf(c);
      s.attempts.push({ total: r.total, care: st.ended ? SIM.outcome(c, st).total : null, date: new Date().toISOString().slice(0, 16) }); s.attempts = s.attempts.slice(-8); s.tab = T_RESULT; save(c); rerender(c); window.scrollTo(0, 0); return; }
    else if (b.id === 'revise') { s.submitted = false; s.tab = T_DX; }
    else if (b.id === 'restart') { roomPanel = ''; const keep = s.attempts; states[c.id] = Object.assign(blank(), { attempts: keep }); delete sims[c.id]; save(c); rerender(c); return; }
    else return;
    save(c); rerender(c, true); return;
  }
  if (view === 'class' && c) {
    if (b.dataset.sim) { simStep(c, classSim(c), b.dataset.sim, () => {}, () => { const y = scrollY; classView(c); scrollTo(0, y); }); return; }
    if (b.id === 'replaySim') { delete classSims[c.id]; classView(c); return; }
    if (b.dataset.slide) { slide = +b.dataset.slide; classView(c); return; }
    if (b.dataset.reveal === 'rank' || b.dataset.reveal === 'acts') { shown[b.dataset.reveal] = !shown[b.dataset.reveal]; const y = scrollY; classView(c); scrollTo(0, y); return; }
    if (b.id === 'prev') { slide--; classView(c); return; }
    if (b.id === 'next') { slide++; classView(c); return; }
  }
});
document.addEventListener('input', e => {
  const c = current(); if (!c) return;
  const rtId = e.target.dataset && e.target.dataset.rt;
  if (rtId) { const s = getState(c); if (!s.order.includes(rtId)) return; const v = e.target.value.slice(0, 200);
    if (v.trim()) s.rt[rtId] = v; else delete s.rt[rtId]; save(c);
    const box = document.querySelector(`.nanda[data-st="${rtId}"] .rf`); // ids are plain letters, safe in a selector
    if (box) { if (v.trim()) box.textContent = v; else box.innerHTML = '<span class="gap">…</span>'; }
    return; }
  if (e.target.id === 'why') { const s = getState(c); s.why = e.target.value; save(c);
    const need = missing(c, s); const box = document.querySelector('.need'); const sub = $('#submit');
    if (sub) sub.disabled = need.length > 0;
    if (box) { if (need.length) box.querySelector('ul').innerHTML = need.map(k => `<li>${t(k)}</li>`).join(''); else box.remove(); } }
});
document.addEventListener('keydown', e => {
  if (location.hash.slice(1).split('-')[0] !== 'class' || !current() || /TEXTAREA|INPUT/.test(e.target.tagName)) return;
  const fwd = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight', bwd = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';
  if (e.key === fwd && slide < t('slides').length - 1) { slide++; classView(current()); }
  if (e.key === bwd && slide > 0) { slide--; classView(current()); }
});
lastRoute = location.hash.split('-').slice(0, 2).join('-');
route();
}
