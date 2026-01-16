<?php
// api/get_orders.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
include 'db.php';

// Mas simplified na query para iwas error sa columns
$sql = "SELECT * FROM orders ORDER BY id DESC";
$result = $conn->query($sql);

if (!$result) {
    // Kapag nag-error, ipapadala nito ang totoong error message
    echo json_encode(["error" => $conn->error, "sql" => $sql]);
    exit;
}

$orders = [];
while($row = $result->fetch_assoc()) {
    $orders[] = $row;
}

// Siguraduhin na laging array ang lalabas
echo json_encode($orders);
?>