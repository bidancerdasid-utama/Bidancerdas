# Bidancerdas V3.4.3 public homepage
Canonical bidancerdasid-utama/Bidancerdas, feature/admin-v2, base 7087e4500ab68849e8d737cd410241d455229eb0.
Guest root renders the supplied template from landing.php outside public_html. Header and member link use ?masuk=1. The login, locked, password and member screens remain in public_html/index.php and public_html/portal.js. Price, checkout and WhatsApp use current settings. Template copy, illustrations and social links are from the supplied LP. No database migration.
Meta Pixel limited to guest LP with consent. Local consent checks block actual third-party requests. Verify external checkout and activation manually before paid launch.
Production evidence V3.4.2 files installed and seven JS responses 200. Earlier V3.3.7 backup is not the homepage rollback point. Verify V3.4.2 source and back up current files before manual release. No server actions or merge by agent.
Verification PASS in tests/run.sh on isolated PHP 8.4, MariaDB and Chromium. LP widths 320 to 1366, embedded images, sign-in, dashboard, price changes, admin and existing regression flows. No live purchase.
