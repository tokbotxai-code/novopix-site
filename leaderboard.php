<?php
// Ranking gier NovoPix (NovoJet, NovoBot): wlasny skrypt, bez uslug zewnetrznych. Dane w pliku POZA katalogiem strony.
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, ['https://novojet.novopix.uk', 'https://novobot.novopix.uk', 'https://novopix.uk'], true)) { header('Access-Control-Allow-Origin: ' . $origin); header('Vary: Origin'); header('Access-Control-Allow-Methods: GET, POST, OPTIONS'); header('Access-Control-Allow-Headers: Content-Type'); }
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
$GAMES = ['novojet' => 300000, 'novobot' => 1000000]; // maksymalny sensowny wynik
function out($code, $data) { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
$game = strtolower(trim((string)($_REQUEST['game'] ?? '')));
// Dzienne wyzwanie NovoJet: osobna lista na dzien (tylko dzisiejsza data UTC), klucz novojet-dRRRRMMDD.
if (preg_match('/^novojet-d(\d{8})$/', $game, $dm) && $dm[1] === gmdate('Ymd')) $GAMES[$game] = 300000;
if (!isset($GAMES[$game])) out(400, ['ok' => false]);
$dir = getenv('NOVOPIX_DATA_DIR') ?: dirname(__DIR__);
$file = rtrim($dir, '/') . '/novopix-leaderboard-' . $game . '.json';
$rows = is_file($file) ? (json_decode((string)file_get_contents($file), true) ?: []) : [];
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    $n = max(1, min(20, (int)($_GET['limit'] ?? 10)));
    out(200, ['ok' => true, 'top' => array_slice($rows, 0, $n)]);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, ['ok' => false]);
$name = trim((string)($_POST['name'] ?? ''));
$score = (int)($_POST['score'] ?? 0);
if (!preg_match('/^[A-Za-z0-9 _-]{2,12}$/', $name) || $score < 1 || $score > $GAMES[$game]) out(422, ['ok' => false]);
$bad = ['fuck', 'shit', 'cunt', 'nazi', 'rape', 'dick', 'bitch', 'kurw', 'chuj', 'jeb', 'pizd'];
foreach ($bad as $b) { if (strpos(strtolower(str_replace([' ', '_', '-'], '', $name)), $b) !== false) out(422, ['ok' => false]); }
// limit: 20 wynikow na godzine z jednego IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$f = sys_get_temp_dir() . '/np_lb_' . md5($ip);
$now = time(); $hits = [];
if (is_file($f)) { $hits = array_filter(array_map('intval', explode(',', (string)file_get_contents($f))), fn($t) => $now - $t < 3600); }
if (count($hits) >= 20) out(429, ['ok' => false]);
$hits[] = $now; @file_put_contents($f, implode(',', $hits));
$found = false;
foreach ($rows as &$r) { if (strcasecmp($r['name'], $name) === 0) { $found = true; if ($score > $r['score']) { $r['score'] = $score; $r['date'] = gmdate('Y-m-d'); } } }
unset($r);
if (!$found) $rows[] = ['name' => $name, 'score' => $score, 'date' => gmdate('Y-m-d')];
usort($rows, fn($a, $b) => $b['score'] <=> $a['score']);
$rows = array_slice($rows, 0, 50);
$ok = @file_put_contents($file, json_encode($rows, JSON_UNESCAPED_UNICODE), LOCK_EX) !== false;
if ($ok) @chmod($file, 0600);
$rank = 0; foreach ($rows as $i => $r) { if (strcasecmp($r['name'], $name) === 0) { $rank = $i + 1; break; } }
out($ok ? 200 : 500, ['ok' => $ok, 'rank' => $rank, 'top' => array_slice($rows, 0, 10)]);
