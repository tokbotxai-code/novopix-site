<?php
// Temporary reachability probe (no mail is sent). Removed right after use.
header('Content-Type: application/json'); header('X-Robots-Tag: noindex');
$r = [];
foreach ([['ssl', 465], ['tcp', 587], ['tcp', 25], ['tcp', 2525]] as [$t, $p]) {
    $t0 = microtime(true);
    $fp = @stream_socket_client($t . '://smtp.spacemail.com:' . $p, $en, $es, 6);
    $r[$p] = $fp ? ['open', trim(fgets($fp, 200) ?: '')] : ['closed', trim($en . ' ' . $es)];
    if ($fp) fclose($fp);
    $r[$p][] = round(microtime(true) - $t0, 1);
}
echo json_encode($r);
