<?php
require_once '../../../portfolio/config.php';
require_once '../cors.php';
require_once '../../../portfolio/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(['error' => 'Method not allowed'], 405);
}

// Get POST data
$data = json_decode(file_get_contents("php://input"), true);

$name = $data['name'] ?? '';
$email = $data['email'] ?? '';
$subject = $data['subject'] ?? 'No Subject';
$message = $data['message'] ?? '';

if (empty($name) || empty($email) || empty($message)) {
    sendResponse(['error' => 'Missing required fields'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendResponse(['error' => 'Invalid email address'], 400);
}

$mail = new PHPMailer(true);

try {
    // Server settings
    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = SMTP_USER;
    $mail->Password   = SMTP_PASS;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;

    // Recipients
    $mail->setFrom(SMTP_USER, 'Portfolio Contact');
    $mail->addAddress(SMTP_USER); // Send to yourself
    $mail->addReplyTo($email, $name);

    // Content
    $mail->isHTML(true);
    $mail->Subject = "Portfolio Contact: " . $subject;
    $mail->Body    = "
        <h3>New Message from Portfolio</h3>
        <p><strong>Name:</strong> {$name}</p>
        <p><strong>Email:</strong> {$email}</p>
        <p><strong>Subject:</strong> {$subject}</p>
        <p><strong>Message:</strong><br>{$message}</p>
    ";
    $mail->AltBody = "New Message from Portfolio\nName: {$name}\nEmail: {$email}\nSubject: {$subject}\nMessage:\n{$message}";

    $mail->send();
    sendResponse(['success' => true]);
} catch (Exception $e) {
    sendResponse(['error' => "Message could not be sent. Mailer Error: {$mail->ErrorInfo}"], 500);
}
