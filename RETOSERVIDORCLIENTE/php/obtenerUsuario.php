<?php
header('Content-Type: application/json; charset=utf-8');
include 'conexion.php';

// Recibir el ID desde GET
$id = $_GET['id'] ?? '';

if (empty($id) || !is_numeric($id)) {
    echo json_encode(["error" => "ID no proporcionado o inválido"]);
    exit;
}

try {
    // Consulta combinando PERFIL y USUARIO
    $sql = "SELECT 
                P.CODU,
                P.NOMBRE,
                P.APELLIDOS,
                P.EMAIL,
                P.USERNAME,
                P.TELEFONO,
                U.GENERO,
                U.NUM_TARJETA
            FROM PERFIL P
            LEFT JOIN USUARIO U ON P.CODU = U.CODU
            WHERE P.CODU = :id
            LIMIT 1";

    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    $stmt->execute();

    $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($usuario) {
        // 🔽 esta línea convierte todas las claves a minúsculas automáticamente
        $usuario = array_change_key_case($usuario, CASE_LOWER);

        echo json_encode($usuario, JSON_UNESCAPED_UNICODE);
    } else {
        echo json_encode(["error" => "Usuario no encontrado"]);
    }

} catch (PDOException $e) {
    echo json_encode(["error" => "Error BD: " . $e->getMessage()]);
}
?>
