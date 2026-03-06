<?php
require_once '../../../portfolio/config.php';
require_once '../cors.php';

setCorsHeaders();

$token = getBearerToken();

if ($token) {
    try {
        $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, DB_USER, DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

        $stmt = $pdo->prepare("DELETE FROM admin_sessions WHERE token = ?");
        $stmt->execute([$token]);
    } catch (PDOException $e) {
        // Ignore DB errors on logout
    }
}

sendResponse(['success' => true]);
