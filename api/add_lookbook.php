<?php
// api/add_lookbook.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost", "root", "", "alwaysremember_db");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $caption = $_POST['caption'];
    $target_dir = "../uploads/";
    
    $file_name = "LB_" . time() . "_" . basename($_FILES["image"]["name"]);
    $target_file = $target_dir . $file_name;

    if (move_uploaded_file($_FILES["image"]["tmp_name"], $target_file)) {
        $db_path = "uploads/" . $file_name;
        $stmt = $conn->prepare("INSERT INTO lookbook (image_path, caption) VALUES (?, ?)");
        $stmt->bind_param("ss", $db_path, $caption);
        
        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Lookbook photo added!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "DB Error"]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Upload failed"]);
    }
}
?>