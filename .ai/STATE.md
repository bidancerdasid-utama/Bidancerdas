# Project state

Repository bidancerdasid-utama/Bidancerdas, feature/admin-v2 based on feature/whitelabel 5870daa60cd6bb4ed9e6ed431561eb2674248605. No merge, server access or automatic deployment. Verify remote branch head before rollout.

V2 adds manual membership and Super Admin, clinic operator, database CMS, upload and entitlement gates, audience profile, favorites, landing edits, and a single Scalev checkout. Lynk is a fallback only. License list and backup dates are manual records. Keep per-brand databases separate. No new free registration. Older accounts without paid_until need a trial or renewal to regain access. Do not reset history.

Local PHP 8.4 / MariaDB 11.8 / Chromium tests cover additive migration, two databases, authorization, checkout link count, admin, payments, profile, records and media. Repeat on code changes. No production verification of V2. No payment made.

Scalev product URL replaces empty cart link. Public checkout HTML showed Aplikasi Bidan Cerdas (Akses 1 Tahun) Rp 49.000 on 2026-12-17. Check admin overrides before rollout. Real webhook adapters, channel delivery, premium content and editorial checks remain open. Use manual verification before granting access. See PANDUAN_DUPLIKASI_BIDAN.md for backup, migration-v2.sql, private operator creation, testing and rollback.

V2.1 on feature/admin-v2 from c5676e9425446132e6b60f24eabf1c8429ba0485. Personal home, phase shortcuts, avatar, mobile navigation, records layout and dated private agenda. PHP syntax, JS syntax and tests/run.sh passed locally including account isolation, agenda toggle and reload, date changes, desktop records width and V2 regression. V2 confirmed manually by user on Hostinger, V2.1 pending manual deployment. Check backup and drift first. Apply only migration-v21.sql on V2 then update common.php and public_html/{api.php,day.css,portal.js,index.php}. Preserve local.php and existing records. Verify active and paused accounts, agenda persistence and history. Roll back changed files from backup leaving additive table intact. No scheduled notifications.
