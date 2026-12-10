# NurseShift

**Live site:** https://xnur70.github.io/nurseshift/

NurseShift is a web-based nursing simulation for students and educators. Students work through fictional
patient cases: they review the chart, interview the patient, compare vital signs over time, respond to an
evolving scenario, and prioritize nursing diagnoses (NANDA-I) with supporting evidence, then get feedback.
Educators can present a case in class as an ungraded discussion activity.

- Arabic and English navigation; training content in English.
- No accounts. Progress is saved only in the visitor's own browser (localStorage).
- Night shift (Beta): an experimental 2D pixel-art mode. Walk a night ward, answer bells and alarms, assess three patients,
  call the doctor (SBAR) and get scored feedback on priorities and safety. Drawn and voiced in code, no files.
- All patients and cases are fictional and for education only, not clinical guidance.

نيرس شفت: محاكاة تمريضية على الويب لطلاب وأساتذة التمريض. حالات مرضى خيالية، مراجعة الملف، مقابلة المريض،
متابعة العلامات الحيوية، وترتيب التشخيصات التمريضية بالأدلة مع تغذية راجعة. بدون حسابات، والتقدم محفوظ في متصفحك فقط.

## How it is built

A static site with no server and no build step: `index.html`, `app.js` (interface), `sim.js` (scenario
engine) `cases*.js` (case data) and `night.js` / `night-art.js` / `night.css` (pixel night shift mode). Art is in `art/`, self-hosted fonts in `fonts/`.
Security notes are in [SECURITY.md](SECURITY.md).

## Tests

```
node tests/cases.test.cjs
NODE_PATH=$(npm root -g) node tests/e2e.cjs <screenshots dir>   # needs Playwright
NODE_PATH=$(npm root -g) node tests/security.cjs                # needs Playwright
NODE_PATH=$(npm root -g) node tests/night.cjs                   # needs Playwright
```

## Rights

Copyright (c) 2026 Xnur70. All rights reserved. The code, cases, text and art may not be copied,
modified, redistributed or used commercially without written permission. See [LICENSE](LICENSE).
Students and educators are welcome to use the live site for learning and teaching.

جميع الحقوق محفوظة. لا يجوز النسخ أو التعديل أو إعادة النشر أو الاستخدام التجاري بدون إذن كتابي.

## Credits

Fonts: IBM Plex Sans Arabic and Inter, both under the SIL Open Font License 1.1 (see `fonts/`).
