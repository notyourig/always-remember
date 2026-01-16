<?php
include 'db.php'; // Gagamitin ang ginawa mong connection file

$sql = "SELECT * FROM products ORDER BY id DESC";
$result = $conn->query($sql);

$products = [];

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $products[] = $row;
    }
}

echo json_encode($products); // Isesend ang data bilang JSON
$conn->close();
?>