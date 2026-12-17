# Bidancerdas V3.3.7 release candidate
Canonical bidancerdasid-utama/Bidancerdas, feature/admin-v2. Base 5c985bbdb1764aeb28b23990374216b6b57ce058.
Combined V3.2.4 through V3.3.7. Single dashboard, explicit phase selection, compact child navigation, profile-free stimulation. Child growth, development, appointments, meal planner, sleep, journals, local album captions and selective print reports. See children.php, promil.php, public_html and tests in this commit.
Optional fields, no migration. New linked Agenda appointments use stable child IDs. Do not infer links for old entries. Meal ideas from history only. No clinical signoff.
Local tests/run.sh PASS with PHP 8.4, MariaDB and Chromium including reload, isolation, responsive navigation, reports and admin regression. Static checks PASS.
Last user evidence for grateful-red-lapwing-55.hostingersite.com is V3.2.3. Manual production only. No merge or deploy. Next verify remote, then when requested confirm clean server state and fresh backup before manual release. Verify actual phone, child switching, timers, Agenda and print on target.
