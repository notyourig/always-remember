<?php
// File: C:\xampp\htdocs\alwaysremember\api\delete_lookbook.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

// Kapag 'preflight' request (OPTIONS), wag na tumuloy
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { exit; }

include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['id'])) {
    $id = $data['id'];
    
    // 1. Kunin muna ang file path para mabura ang actual photo sa folder
    $res = $conn->query("SELECT image_path FROM lookbook WHERE id = $id");
    $row = $res->fetch_assoc();
    
    if ($row) {
        $file = "../" . $row['image_path'];
        if (file_exists($file)) { 
            unlink($file); // Buburahin ang JPEG/PNG file sa uploads folder
        }
    }

    // 2. Burahin ang record sa database
    if ($conn->query("DELETE FROM lookbook WHERE id = $id")) {
        echo json_encode(["status" => "success", "message" => "Visual removed!"]);
    } else {
        echo json_encode(["status" => "error", "message" => $conn->error]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "No ID provided"]);
}
?>