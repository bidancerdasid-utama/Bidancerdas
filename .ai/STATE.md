# Project state

Target bidancerdasid-utama/Bidancerdas, feature/whitelabel from main 1b9bd87ce42e01c6ef6bee0d03536f833c82081a. Scope limited to source on this branch. No merge or production operations. Verify delivery against remote HEAD at handoff.

Adapted supplied PHP portal and dashboard. Keep one installation and database per brand. Config in config.php with private overrides. No legacy data import. Catalog in catalog.json. Old owner PIN, lead and CMS routes retired in this installation.

Verified locally with PHP 8.4, MariaDB 11.8 and Chromium. tests/run.sh covers isolation, signed test messages, repeat payment, password change, entitlement expiry, four tools and reading progress. Repeat when relevant code or environment changes.

Open work before launch includes actual provider adapters, verified checkout links and product IDs, mail and gateway delivery tests, premium manuscripts, editorial review, recovery and staging. See PANDUAN_DUPLIKASI_BIDAN.md. No production data or secrets in source.
