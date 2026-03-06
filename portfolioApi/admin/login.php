<?php
require_once '../../../portfolio/config.php';
require_once '../cors.php';

setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(['error' => 'Method not allowed'], 405);
}

$data = json_decode(file_get_contents("php://input"), true);
$password = $data['password'] ?? '';

if (password_verify($password, ADMIN_PASSWORD_HASH)) {
    try {
        $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, DB_USER, DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

        $token = bin2hex(random_bytes(32));
        $expires = date('Y-m-d H:i:s', time() + TOKEN_EXPIRY_SECONDS);

        $stmt = $pdo->prepare("INSERT INTO admin_sessions (token, expires_at) VALUES (?, ?)");
        $stmt->execute([$token, $expires]);

        sendResponse(['token' => $token, 'expires_at' => $expires]);
    } catch (PDOException $e) {
        sendResponse(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
} else {
    sendResponse(['error' => 'Invalid password'], 401);
}
