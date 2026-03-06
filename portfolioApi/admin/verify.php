<?php
require_once '../../../portfolio/config.php';
require_once '../cors.php';

setCorsHeaders();

$token = getBearerToken();

if (!$token) {
    sendResponse(['valid' => false], 401);
}

try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $stmt = $pdo->prepare("SELECT * FROM admin_sessions WHERE token = ? AND expires_at > NOW()");
    $stmt->execute([$token]);
    
    if ($stmt->fetch()) {
        sendResponse(['valid' => true]);
    } else {
        sendResponse(['valid' => false], 401);
    }
} catch (PDOException $e) {
    sendResponse(['error' => 'Database error', 'valid' => false], 500);
}
