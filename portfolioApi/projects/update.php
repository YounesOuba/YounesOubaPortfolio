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

    if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
        sendResponse(['error' => 'Method not allowed'], 405);
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $id = $data['id'] ?? null;

    if (!$id) {
        sendResponse(['error' => 'ID is required'], 400);
    }

    $title       = $data['title'] ?? '';
    $description = $data['description'] ?? '';
    $stack       = json_encode($data['stack'] ?? []);
    $image       = $data['image'] ?? '';
    $url_live    = $data['url_live'] ?? '';
    $url_github  = $data['url_github'] ?? '';
    $color       = $data['color'] ?? '#c8ff00';
    $featured    = ($data['featured'] ?? false) ? 1 : 0;
    $sort_order  = intval($data['sort_order'] ?? 0);

    $sql = "UPDATE projects SET title=?, description=?, stack=?, image=?, url_live=?, url_github=?, color=?, featured=?, sort_order=? WHERE id=?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$title, $description, $stack, $image, $url_live, $url_github, $color, $featured, $sort_order, $id]);

    sendResponse(['success' => true]);
} catch (PDOException $e) {
    sendResponse(['error' => 'Database error: ' . $e->getMessage()], 500);
}
