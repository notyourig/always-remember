
<?php
// manual_login.php 1. CORS Headers - Pinaka-importante para hindi ma-block
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { exit; }

include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['email']) && isset($data['password'])) {
    $email = $data['email'];
    $password = $data['password'];

    // 2. CHECK SA ADMINS TABLE
    $stmtAdmin = $conn->prepare("SELECT * FROM admins WHERE email = ? AND password = ?");
    $stmtAdmin->bind_param("ss", $email, $password);
    $stmtAdmin->execute();
    $resAdmin = $stmtAdmin->get_result();

    if ($resAdmin->num_rows > 0) {
        echo json_encode([
            "status" => "success",
            "role" => "admin", // Identifier para sa Admin
            "message" => "Welcome back, John Carl!",
            "token" => "ar_logged_in_2026"
        ]);
        exit;
    }

    // 3. CHECK SA USERS TABLE (PARA SA CLIENTS)
    $stmtUser = $conn->prepare("SELECT * FROM users WHERE email = ? AND password = ?");
    $stmtUser->bind_param("ss", $email, $password);
    $stmtUser->execute();
    $resUser = $stmtUser->get_result();

    if ($resUser->num_rows > 0) {
        $user = $resUser->fetch_assoc();
        echo json_encode([
            "status" => "success",
            "role" => "client", // Identifier para sa Client
            "user" => [
                "name" => $user['name'],
                "email" => $user['email']
            ]
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Maling Email o Password!"]);
    }
}
?>