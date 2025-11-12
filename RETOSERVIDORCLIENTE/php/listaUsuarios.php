<?php
include 'conexion.php';
header('Content-Type: application/json; charset=utf-8');

try {
    $sql = "SELECT 
                P.CODU, 
                P.EMAIL, 
                P.USERNAME, 
                P.TELEFONO, 
                P.NOMBRE, 
                P.APELLIDOS, 
                U.GENERO, 
                U.NUM_TARJETA
            FROM PERFIL P
            LEFT JOIN USUARIO U ON P.CODU = U.CODU
            WHERE P.CODU <> 3"; // ❌ Excluye al administrador

    $stmt = $conn->query($sql);
    $usuarios = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(["success" => true, "usuarios" => $usuarios]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error BD: " . $e->getMessage()]);
}
?>
