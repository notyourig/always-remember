<?php
// api/place_order.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

if ($data) {
    $email = $data['email'];
    $fullname = $data['firstName'] . " " . $data['lastName'];
    $address = $data['address'];
    $barangay = $data['barangay'];
    $city = $data['city'];
    $province = $data['province'];
    $postal_code = $data['postalCode'];
    $phone = $data['phone'];
    $landmark = $data['landmark'];
    $items = json_encode($data['items']);
    $total = $data['total'];

    // SQL query na kumpleto ang detalye para sa J&T
    $stmt = $conn->prepare("INSERT INTO orders (client_email, fullname, address, barangay, city, province, postal_code, phone, landmark, items_json, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssssssssd", $email, $fullname, $address, $barangay, $city, $province, $postal_code, $phone, $landmark, $items, $total);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success"]);
    } else {
        echo json_encode(["status" => "error", "message" => $conn->error]);
    }
}
?>