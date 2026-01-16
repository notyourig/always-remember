<?php
// api/sync_google_user.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

if($data) {
    $email = $data['email'];
    $name = $data['name'];
    $picture = $data['picture'];

    // I-check kung existing na ang user
    $check = $conn->query("SELECT * FROM users WHERE email = '$email'");

    if($check->num_rows > 0) {
        // Update kung existing na
        $sql = "UPDATE users SET name = '$name', profile_pic = '$picture' WHERE email = '$email'";
    } else {
        // Insert kung bagong user
        $sql = "INSERT INTO users (name, email, profile_pic) VALUES ('$name', '$email', '$picture')";
    }

    if($conn->query($sql)) {
        echo json_encode(["status" => "success"]);
    } else {
        echo json_encode(["status" => "error", "message" => $conn->error]);
    }
}
?>