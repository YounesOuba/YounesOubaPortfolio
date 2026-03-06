<?php
require_once '../../../portfolio/config.php';
require_once '../cors.php';

setCorsHeaders();

try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $stmt = $pdo->query("SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC");
    $projects = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Decode stack field from JSON string to array
    foreach ($projects as &$p) {
        $p['stack'] = json_decode($p['stack'], true) ?: [];
        $p['featured'] = (bool)$p['featured'];
    }

    sendResponse($projects);
} catch (PDOException $e) {
    sendResponse(['error' => 'Database error: ' . $e->getMessage()], 500);
}
