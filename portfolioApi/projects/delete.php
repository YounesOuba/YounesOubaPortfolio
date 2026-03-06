<?php
require_once '../../../portfolio/config.php';
require_once '../cors.php';

setCorsHeaders();

$token = getBearerToken();
if (!$token) {
    sendResponse(['error' => 'Unauthorized'], 401);
}

try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Verify token
    $stmt = $pdo->prepare("SELECT * FROM admin_sessions WHERE token = ? AND expires_at > NOW()");
    $stmt->execute([$token]);
    if (!$stmt->fetch()) {
        sendResponse(['error' => 'Invalid or expired token'], 401);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
        sendResponse(['error' => 'Method not allowed'], 405);
    }

    $id = $_GET['id'] ?? null;

    if (!$id) {
        sendResponse(['error' => 'ID is required'], 400);
    }

    $stmt = $pdo->prepare("DELETE FROM projects WHERE id = ?");
    $stmt->execute([$id]);

    sendResponse(['success' => true]);
} catch (PDOException $e) {
    sendResponse(['error' => 'Database error: ' . $e->getMessage()], 500);
}
