<?php
// File: C:\xampp\htdocs\alwaysremember\api\get_lookbook.php
include 'db.php';

$sql = "SELECT * FROM lookbook ORDER BY id DESC"; // Kunin ang pinakabagong upload muna
$result = $conn->query($sql);

$images = [];

if ($result && $result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $images[] = $row;
    }
}

// I-send ang listahan pabalik sa React
echo json_encode($images);
?>