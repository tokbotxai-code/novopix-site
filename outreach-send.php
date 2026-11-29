<?php
// One-off sender for a few hand-checked business e-mails. Protected by a secret token (only its hash is stored here). Removed after use.
header('Content-Type: application/json; charset=utf-8'); header('X-Robots-Tag: noindex');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit; }
$tok = (string)($_SERVER['HTTP_X_TOKEN'] ?? '');
if (!hash_equals('413f5a35bbb3cf70c0bcc3a8ddf29ec0909977951890b529114092b7bd09e555', hash('sha256', $tok))) { http_response_code(403); echo '{"ok":false}'; exit; }
$list = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($list) || count($list) < 1 || count($list) > 5) { http_response_code(422); echo '{"ok":false}'; exit; }
$res = [];
if (isset($_GET['diag3'])) {
    $r = [];
    $r['min_noextra'] = @mail('test@example.org', 'diag3 a', 'diag body');
    $r['from_hdr_only'] = @mail('test@example.org', 'diag3 b', 'diag body', "From: contact@novopix.uk");
    $r['f_only'] = @mail('test@example.org', 'diag3 c', 'diag body', '', '-fcontact@novopix.uk');
    $r['local_other'] = @mail('postmaster@novopix.uk', 'diag3 d', 'diag body', "From: contact@novopix.uk");
    echo json_encode($r); exit;
}
if (isset($_GET['diag2'])) {
    $base = "From: NovoPix <contact@novopix.uk>\r\nReply-To: contact@novopix.uk\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    $r = [];
    foreach (['test@example.org','sfearnplumbing-test@example.net'] as $t) {
        $r[$t . ' base'] = [@mail($t, 'diag2 base', 'diag body', $base, '-fcontact@novopix.uk'), error_get_last()['message'] ?? null];
        $r[$t . ' bcc'] = [@mail($t, 'diag2 bcc', 'diag body', $base . "Bcc: contact@novopix.uk\r\n", '-fcontact@novopix.uk'), error_get_last()['message'] ?? null];
    }
    $r['sendmail_path'] = ini_get('sendmail_path'); $r['mail_log'] = ini_get('mail.log');
    echo json_encode($r); exit;
}
if (isset($_GET['diag'])) {
    $t = (string)($list[0]['to'] ?? '');
    if (!preg_match('/@novopix\.uk$/', $t)) { echo '{"ok":false}'; exit; }
    $base = "From: NovoPix <contact@novopix.uk>\r\nReply-To: contact@novopix.uk\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    $full = $base . "Bcc: contact@novopix.uk\r\nList-Unsubscribe: <mailto:contact@novopix.uk?subject=unsubscribe>\r\n";
    $r = [];
    $r['full+f'] = @mail($t, 'diag 1 full headers and -f', 'diag body 1', $full, '-fcontact@novopix.uk');
    $r['base+f'] = @mail($t, 'diag 2 base headers and -f', 'diag body 2', $base, '-fcontact@novopix.uk');
    $r['full-nof'] = @mail($t, 'diag 3 full headers no -f', 'diag body 3', $full);
    $r['min'] = @mail($t, 'diag 4 minimal', 'diag body 4', "From: contact@novopix.uk");
    echo json_encode($r); exit;
}
foreach ($list as $m) {
    $to = trim((string)($m['to'] ?? '')); $sub = (string)($m['subject'] ?? ''); $body = (string)($m['body'] ?? '');
    if (!filter_var($to, FILTER_VALIDATE_EMAIL) || stripos($to, 'novopix') !== false || $sub === '' || $body === '') { $res[] = [$to, 'skipped']; continue; }
    $h = "From: NovoPix <contact@novopix.uk>\r\nReply-To: contact@novopix.uk\r\nBcc: contact@novopix.uk\r\nList-Unsubscribe: <mailto:contact@novopix.uk?subject=unsubscribe>\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    $res[] = [$to, @mail($to, '=?UTF-8?B?' . base64_encode($sub) . '?=', $body, $h, '-fcontact@novopix.uk') ? 'sent' : 'failed'];
}
echo json_encode(['ok' => true, 'results' => $res]);
