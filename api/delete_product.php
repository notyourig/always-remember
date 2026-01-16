<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

include 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $id = $data['id'];

    // 1. Kunin muna ang file path para mabura ang picture sa folder
    $result = $conn->query("SELECT image_path FROM products WHERE id = $id");
    $row = $result->fetch_assoc();
    if ($row) {
        $file = "../" . $row['image_path'];
        if (file_exists($file)) { unlink($file); } // Binubura ang file sa uploads
    }

    // 2. Burahin sa database
    $sql = "DELETE FROM products WHERE id = $id";
    if ($conn->query($sql) === TRUE) {
        echo json_encode(["status" => "success", "message" => "Product deleted"]);
    } else {
        echo json_encode(["status" => "error", "message" => $conn->error]);
    }
}
?>