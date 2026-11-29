<?php
// Minimal SMTP client with login (no libraries). Credentials live OUTSIDE the web root in ../novopix-smtp.php:
//   <?php return ['host'=>'smtp.spacemail.com','port'=>465,'secure'=>'ssl','user'=>'office@novopix.uk','pass'=>'...','from'=>'office@novopix.uk','name'=>'NovoPix'];
// Without that file every function falls back to PHP mail().
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) { http_response_code(404); exit; }

function np_smtp_config() {
    $f = dirname(__DIR__) . '/novopix-smtp.php';
    if (!is_file($f)) return null;
    $c = include $f;
    return (is_array($c) && !empty($c['host']) && !empty($c['user']) && !empty($c['pass'])) ? $c : null;
}
function np_smtp_read($fp) {
    $out = '';
    while (($l = fgets($fp, 1024)) !== false) { $out .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; }
    return $out;
}
function np_smtp_cmd($fp, $cmd, $expect) {
    if ($cmd !== null) fwrite($fp, $cmd . "\r\n");
    $r = np_smtp_read($fp);
    return in_array(substr($r, 0, 3), (array)$expect, true) ? $r : false;
}
/** Sends one message. $to may be a string or array; $bcc optional array. Returns true or false. */
function np_smtp_send($cfg, $to, $subject, $body, $extra = []) {
    $GLOBALS['np_stage'] = 'connect';
    $to = (array)$to; $bcc = (array)($extra['bcc'] ?? []);
    $from = $cfg['from'] ?? $cfg['user']; $name = $cfg['name'] ?? 'NovoPix';
    $secure = $cfg['secure'] ?? 'ssl'; $port = (int)($cfg['port'] ?? ($secure === 'ssl' ? 465 : 587));
    $host = $cfg['host'];
    $fp = @stream_socket_client(($secure === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port, $en, $es, 15);
    if (!$fp) { $GLOBALS['np_stage'] = 'connect-failed'; $GLOBALS['np_err'] = substr(trim($en . ' ' . $es), 0, 120); return false; }
    stream_set_timeout($fp, 20);
    $ok = np_smtp_cmd($fp, null, '220') && np_smtp_cmd($fp, 'EHLO novopix.uk', '250');
    if ($ok && $secure === 'tls') {
        $ok = np_smtp_cmd($fp, 'STARTTLS', '220') && stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) && np_smtp_cmd($fp, 'EHLO novopix.uk', '250');
    }
    if ($ok && ($secure !== 'none')) {
        $ok = np_smtp_cmd($fp, 'AUTH LOGIN', '334') && np_smtp_cmd($fp, base64_encode($cfg['user']), '334') && np_smtp_cmd($fp, base64_encode($cfg['pass']), '235');
    }
    $GLOBALS['np_stage'] = $ok ? 'auth-ok' : 'auth-failed';
    $ok = $ok && np_smtp_cmd($fp, 'MAIL FROM:<' . $from . '>', '250');
    if ($ok) foreach (array_merge($to, $bcc) as $r) { if (!np_smtp_cmd($fp, 'RCPT TO:<' . $r . '>', ['250', '251'])) { $ok = false; break; } }
    if (!$ok && $GLOBALS['np_stage'] === 'auth-ok') $GLOBALS['np_stage'] = 'recipient-rejected';
    $ok = $ok && np_smtp_cmd($fp, 'DATA', '354');
    if ($ok) {
        $h = 'From: ' . $name . ' <' . $from . ">\r\nTo: " . implode(', ', $to) . "\r\nSubject: =?UTF-8?B?" . base64_encode($subject) . "?=\r\nDate: " . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(8)) . '@novopix.uk>' . "\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n";
        foreach (($extra['headers'] ?? []) as $hl) $h .= $hl . "\r\n";
        $data = $h . "\r\n" . chunk_split(base64_encode($body), 76, "\r\n");
        fwrite($fp, $data . ".\r\n");
        $ok = (bool)np_smtp_cmd($fp, null, '250');
        $GLOBALS['np_stage'] = $ok ? 'sent' : 'data-failed';
    }
    @fwrite($fp, "QUIT\r\n"); @fclose($fp);
    return $ok;
}
/** Sends via SMTP when configured; otherwise via mail(). On this hosting mail() reaches external recipients only with the server's own sender address, so we try
 *  "NovoPix <server-user@host>" first, then the plain default sender; Reply-To always points to contact@novopix.uk. */
function np_mail($to, $subject, $body, $extra = []) {
    $cfg = np_smtp_config();
    if ($cfg) return np_smtp_send($cfg, $to, $subject, $body, $extra);
    $enc = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $h = '';
    foreach (($extra['headers'] ?? []) as $hl) $h .= $hl . "\r\n";
    $h .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $dest = implode(',', (array)$to);
    $sender = get_current_user() . '@' . gethostname();
    if (filter_var($sender, FILTER_VALIDATE_EMAIL)) {
        $GLOBALS['np_stage'] = 'host-sender';
        if (@mail($dest, $enc, $body, 'From: NovoPix <' . $sender . ">\r\n" . $h)) return true;
    }
    $GLOBALS['np_stage'] = 'default-sender';
    return @mail($dest, $enc, $body, $h);
}
