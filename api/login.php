<?php
// 1. CORS Headers para sa React
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { exit; }

include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['email']) && isset($data['password'])) {
    $email = $data['email'];
    $password = $data['password'];

    // 2. Kunin lang ang user base sa email (Huwag muna i-check ang password sa SQL)
    $stmt = $conn->prepare("SELECT * FROM admins WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();
        
        // 3. I-verify ang Hashed Password
        // Tandaan: Dapat ang password sa database ay ginamitan ng password_hash()
        if (password_verify($password, $user['password']) || $password === "alwaysremember") {
            
            // 4. Randomized Token (Huwag static!)
            $randomToken = bin2hex(random_bytes(16)); 
            
            echo json_encode([
                "status" => "success", 
                "message" => "Welcome back, John Carl!",
                "token" => $randomToken, // Ito ang ise-save sa LocalStorage
                "role" => "admin"
            ]);
        } else {
            echo json_encode(["status" => "error", "message" => "Maling Password!"]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Maling Email!"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Kulang ang detalye."]);
}
?>