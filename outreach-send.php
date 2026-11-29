<?php
// One-off sender for a few hand-checked business e-mails. Protected by a secret token (only its hash is stored here). Removed after use.
header('Content-Type: application/json; charset=utf-8'); header('X-Robots-Tag: noindex');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit; }
$tok = (string)($_SERVER['HTTP_X_TOKEN'] ?? '');
if (!hash_equals('413f5a35bbb3cf70c0bcc3a8ddf29ec0909977951890b529114092b7bd09e555', hash('sha256', $tok))) { http_response_code(403); echo '{"ok":false}'; exit; }
$list = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($list) || count($list) < 1 || count($list) > 5) { http_response_code(422); echo '{"ok":false}'; exit; }
$res = [];
foreach ($list as $m) {
    $to = trim((string)($m['to'] ?? '')); $sub = (string)($m['subject'] ?? ''); $body = (string)($m['body'] ?? '');
    if (!filter_var($to, FILTER_VALIDATE_EMAIL) || stripos($to, 'novopix') !== false || $sub === '' || $body === '') { $res[] = [$to, 'skipped']; continue; }
    $h = "From: NovoPix <contact@novopix.uk>\r\nReply-To: contact@novopix.uk\r\nBcc: contact@novopix.uk\r\nList-Unsubscribe: <mailto:contact@novopix.uk?subject=unsubscribe>\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    $res[] = [$to, @mail($to, '=?UTF-8?B?' . base64_encode($sub) . '?=', $body, $h, '-fcontact@novopix.uk') ? 'sent' : 'failed'];
}
echo json_encode(['ok' => true, 'results' => $res]);
