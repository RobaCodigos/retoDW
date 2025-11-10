<?php
header('Content-Type: application/json; charset=utf-8');
include 'conexion.php';

// Obtener ID desde POST
$id = $_POST['id'] ?? '';

// Validar ID
if (empty($id) || !is_numeric($id)) {
    echo json_encode(["success" => false, "message" => "ID inválido o no proporcionado"]);
    exit;
}

try {
    // Verificar si existe el usuario primero
    $check = $conn->prepare("SELECT * FROM PERFIL WHERE CODU = :id");
    $check->bindParam(':id', $id, PDO::PARAM_INT);
    $check->execute();
    if ($check->rowCount() === 0) {
        echo json_encode(["success" => false, "message" => "Usuario no encontrado"]);
        exit;
    }

    // ✅ Eliminar usuario correctamente
    $sql = "DELETE FROM PERFIL WHERE CODU = :id";
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    $stmt->execute();

    echo json_encode(["success" => true, "message" => "Cuenta eliminada correctamente"]);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error en BD: " . $e->getMessage()]);
}
?>
