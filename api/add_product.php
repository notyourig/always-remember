<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// I-verify kung 'alwaysremember_db' ang name sa phpMyAdmin mo
$conn = new mysqli("localhost", "root", "", "alwaysremember_db");

if ($conn->connect_error) {
    echo json_encode(["status" => "error", "message" => "Database connection failed"]);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = $_POST['name'];
    $price = $_POST['price'];
    
    // Folder path (isang folder pabalik mula sa 'api' folder)
    $target_dir = "../uploads/"; 
    if (!file_exists($target_dir)) {
        mkdir($target_dir, 0777, true);
    }
    
    // Binibigyan ng unique name ang file gamit ang timestamp
    $file_name = time() . "_" . basename($_FILES["image"]["name"]);
    $target_file = $target_dir . $file_name;
    $imageFileType = strtolower(pathinfo($target_file, PATHINFO_EXTENSION));

    // Simple Validation
    if($imageFileType != "jpg" && $imageFileType != "png" && $imageFileType != "jpeg") {
        echo json_encode(["status" => "error", "message" => "Only JPG, JPEG, PNG allowed."]);
        exit();
    }

    if (move_uploaded_file($_FILES["image"]["tmp_name"], $target_file)) {
        // Ito ang path na isasave natin para mabasa ng React
        $db_image_path = "uploads/" . $file_name; 
        
        $stmt = $conn->prepare("INSERT INTO products (name, price, image_path) VALUES (?, ?, ?)");
        $stmt->bind_param("sds", $name, $price, $db_image_path);
        
        if ($stmt->execute()) {
            // FIX: Nagpadala ng 'status' => 'success'
            echo json_encode(["status" => "success", "message" => "Product uploaded successfully!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "DB Error: " . $conn->error]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to save file to folder."]);
    }
}
?>