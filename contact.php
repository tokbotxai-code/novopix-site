<?php
// Formularz kontaktowy NovoPix: wysyla wiadomosc na contact@novopix.uk (wlasny skrypt, bez uslug zewnetrznych).
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
// Jezyk formularza: lang=en|pl (domyslnie en). Odpowiedzi JSON maja komunikat w tym jezyku.
$lang = (strtolower(trim((string)($_POST['lang'] ?? 'en'))) === 'pl') ? 'pl' : 'en';
$MSG = [
    'en' => ['ok' => 'Thank you. We will reply by e-mail.', 'invalid' => 'Please check your name, e-mail address and message.', 'limit' => 'Too many messages. Please try again later or write to contact@novopix.uk.', 'fail' => 'Could not send. Please write to contact@novopix.uk.', 'method' => 'Method not allowed.'],
    'pl' => ['ok' => 'Dziękujemy. Odpowiemy e-mailem.', 'invalid' => 'Sprawdź imię, adres e-mail i treść wiadomości.', 'limit' => 'Zbyt wiele wiadomości. Spróbuj później lub napisz na contact@novopix.uk.', 'fail' => 'Nie udało się wysłać. Napisz na contact@novopix.uk.', 'method' => 'Niedozwolona metoda.'],
];
function mb_strtok_name($n) { $n = trim(preg_replace('/\s+/', ' ', $n)); $p = explode(' ', $n); return mb_substr($p[0], 0, 40); }
function out($code, $ok, $key = null) { global $MSG, $lang; http_response_code($code); $r = ['ok' => $ok]; $k = $key ?? ($ok ? 'ok' : 'fail'); $r['message'] = $MSG[$lang][$k]; echo json_encode($r, JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, false, 'method');
if (!empty($_POST['website'])) out(200, true); // pulapka na boty
$name = trim((string)($_POST['name'] ?? ''));
$email = trim((string)($_POST['email'] ?? ''));
$msg = trim((string)($_POST['message'] ?? ''));
$phone = preg_replace('/[^0-9+() -]/', '', substr(trim((string)($_POST['phone'] ?? '')), 0, 25));
if (mb_strlen($name) < 2 || mb_strlen($name) > 80 || mb_strlen($msg) < 2 || mb_strlen($msg) > 4000 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 120) out(422, false, 'invalid');
// limit: 5 wiadomosci na godzine z jednego IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$f = sys_get_temp_dir() . '/np_contact_' . md5($ip);
$now = time(); $hits = [];
if (is_file($f)) { $hits = array_filter(array_map('intval', explode(',', (string)file_get_contents($f))), fn($t) => $now - $t < 3600); }
if (count($hits) >= 5) out(429, false, 'limit');
$hits[] = $now; @file_put_contents($f, implode(',', $hits));
$clean = fn($s) => str_replace(["\r", "\n"], ' ', $s);
// Black Friday 2026 (24-30.11, UTC = czas UK w listopadzie): zapytanie z akcji dostaje znacznik w temacie i w tresci. Data sprawdzana po stronie serwera.
function bf2026_active(int $t): bool { return $t >= 1795478400 && $t < 1796083200; }
$bf = (($_POST['sale'] ?? '') === 'bf2026') && bf2026_active(time());
$subject = 'NovoPix: ' . ($lang === 'pl' ? 'wiadomość od ' : 'message from ') . $clean($name) . ' [' . strtoupper($lang) . ']' . ($bf ? ' [BLACK FRIDAY -50%]' : '');
if ($phone !== '') $subject .= ' [CALL BACK]';
$body = $msg . "\n\n--\n" . $name . " <" . $email . ">\nLanguage: " . $lang . "\n" . ($phone !== '' ? "Phone (call back, 9:00-16:00 UK): " . $phone . "\n" : "") . "IP: " . $ip . "\n" . ($bf ? "Sale: Black Friday 2026 (-50%), asked during the sale window\n" : "");
$srcv = preg_replace('/[^A-Za-z0-9._\/ -]/', '', substr((string)($_POST['src'] ?? ''), 0, 100));
if ($srcv !== '') $body .= "Source: " . $srcv . "\n";
$headers = "From: NovoPix <contact@novopix.uk>\r\nReply-To: " . $clean($email) . "\r\nContent-Type: text/plain; charset=UTF-8\r\n";
$sent = @mail('contact@novopix.uk', '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers, '-fcontact@novopix.uk');
if (!$sent) out(500, false, 'fail');
// Automatyczna odpowiedz z oferta dla osoby, ktora wyslala formularz (jeden mail, ten sam limit 5/h z IP; blad wysylki nie psuje odpowiedzi).
$first = $clean(mb_strtok_name($name));
if ($lang === 'pl') {
    $rs = 'Twoja wiadomość do NovoPix i oferta: strona w 5 dni';
    $rb = "Cześć $first,\n\ndziękujemy za wiadomość. Odpowiemy osobiście e-mailem.\n\nW międzyczasie nasza oferta: strona w 5 dni roboczych od chwili, gdy mamy Twoje treści.\n- Start, 990 zł netto: jednostronicowa strona z naszego szablonu, Twoja marka, formularz kontaktowy i podstawowe SEO.\n- Pro, 1 499 zł netto: do 5 podstron, formularze, podstawy SEO, mobile-first, sprawdzona szybkość.\nCeny jednorazowe, doliczamy VAT 23%. Dokładny zakres i cenę potwierdzamy na piśmie przed pracą.\n\nSzczegóły: https://novopix.uk/pl/strona-w-5-dni/?utm_source=email&utm_medium=autoreply&utm_campaign=contact\nWycena online: https://novopix.uk/pl/cennik/?utm_source=email&utm_medium=autoreply&utm_campaign=contact\n\nPozdrawiamy,\nNovoPix\ncontact@novopix.uk\nTelefon: 07435 532 408 (9:00–16:00 czasu brytyjskiego)\n\nTo automatyczna wiadomość po wysłaniu formularza na novopix.uk. Jeśli to nie Ty go wysłałeś(-aś), zignoruj ją.";
} else {
    $rs = 'Your message to NovoPix and our offer: a website in 5 days';
    $rb = "Hi $first,\n\nthank you for your message. We will reply personally by e-mail.\n\nIn the meantime, our offer: a website in 5 working days from the moment we have your content.\n- Start, £349 ex VAT: one-page site from our template, your brand, contact form and basic SEO.\n- Pro, £599 ex VAT: up to 5 pages, forms, SEO basics, mobile-first, speed-checked.\nPrices are one-off. We confirm the exact scope and price in writing before any work.\n\nDetails: https://novopix.uk/website-in-5-days/?utm_source=email&utm_medium=autoreply&utm_campaign=contact\nOnline estimate: https://novopix.uk/pricing/?utm_source=email&utm_medium=autoreply&utm_campaign=contact\n\nBest regards,\nNovoPix\ncontact@novopix.uk\nPhone: 07435 532 408 (9:00–16:00 UK time)\n\nThis is an automatic message sent after you used the contact form on novopix.uk. If it was not you, please ignore it.";
}
require_once __DIR__ . '/_smtp.php';
$np_ok = np_mail($email, $rs, $rb, ['headers' => ['Reply-To: contact@novopix.uk', 'Auto-Submitted: auto-replied']]);
if ($np_cfg = np_smtp_config()) header('X-Autoreply-Target: ' . ($np_cfg['host'] ?? '?') . ':' . ($np_cfg['port'] ?? '?') . ' ' . ($np_cfg['secure'] ?? '?') . ' ' . preg_replace('/[\r\n]+/', ' ', (string)($GLOBALS['np_err'] ?? '')));
header('X-Autoreply: ' . (np_smtp_config() ? 'smtp:' . ($GLOBALS['np_stage'] ?? '?') : 'mail:' . ($np_ok ? 'sent' : 'blocked')));
out(200, true);
