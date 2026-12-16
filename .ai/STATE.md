# Project state

Repository bidancerdasid-utama/Bidancerdas, feature/admin-v2 based on feature/whitelabel 5870daa60cd6bb4ed9e6ed431561eb2674248605. No merge, server access or automatic deployment. Verify remote branch head before rollout.

V2 adds manual membership and Super Admin, clinic operator, database CMS, upload and entitlement gates, audience profile, favorites, landing edits, and a single Scalev checkout. Lynk is a fallback only. License list and backup dates are manual records. Keep per-brand databases separate. No new free registration. Older accounts without paid_until need a trial or renewal to regain access. Do not reset history.

Local PHP 8.4 / MariaDB 11.8 / Chromium tests cover additive migration, two databases, authorization, checkout link count, admin, payments, profile, records and media. Repeat on code changes. No production verification of V2. No payment made.

Before launch verify a checkout link with the correct prefilled product and amount from a clean browser. Initial direct checkout HTML had an empty cart. Real webhook adapters, channel delivery, premium content and editorial checks remain open. Use manual verification before granting access. See PANDUAN_DUPLIKASI_BIDAN.md for backup, migration-v2.sql, private operator creation, testing and rollback.
