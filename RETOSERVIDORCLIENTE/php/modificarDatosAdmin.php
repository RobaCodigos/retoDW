<?php
// Archivo: php/modificarDatosAdmin.php

require_once 'conexion.php'; 

header('Content-Type: application/json; charset=utf-8');
$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    $response['message'] = 'Método de solicitud no permitido.';
    echo json_encode($response);
    exit;
}

// 1. Recoger y sanear los datos del JSON
$data = json_decode(file_get_contents("php://input"), true); 

// Asignación de variables con valores por defecto para evitar errores en htmlspecialchars
$codu = $data['id'] ?? 0;
$email = $data['email'] ?? '';
$username = $data['username'] ?? '';
$telefono = $data['telefono'] ?? 0;
$nombre = $data['nombre'] ?? '';
$apellidos = $data['apellido'] ?? ''; 
$cuentaCorriente = $data['cuenta_corriente'] ?? ''; 

// 2. Convertir y sanear
$codu = (int)$codu;
$telefono = (int)$telefono;
$email = htmlspecialchars(trim($email));
$username = htmlspecialchars(trim($username));
$nombre = htmlspecialchars(trim($nombre));
$apellidos = htmlspecialchars(trim($apellidos));
$cuentaCorriente = htmlspecialchars(trim($cuentaCorriente));

if ($codu === 0 || empty($email) || empty($cuentaCorriente)) {
    $response['message'] = 'Faltan campos obligatorios para la edición del Administrador.';
    echo json_encode($response);
    exit;
}

try {
    // 3. Consulta ÚNICA: UPDATE con JOIN
    $sql = "UPDATE PERFIL P
            INNER JOIN ADMINISTRADOR A ON P.CODU = A.CODU
            SET P.EMAIL = :email,
                P.USERNAME = :username,
                P.TELEFONO = :telefono,
                P.NOMBRE = :nombre,
                P.APELLIDOS = :apellidos,
                A.CUENTA_CORRIENTE = :cuentaCorriente 
            WHERE P.CODU = :codu";

    // 💡 Usa $conn o $pdo, la variable que uses en tu conexion.php.
    // Usaremos $conn por consistencia con tus otros scripts.
    $stmt = $conn->prepare($sql); 
    
    // 4. Bindear (enlazar) todos los parámetros
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':username', $username);
    $stmt->bindParam(':telefono', $telefono, PDO::PARAM_INT);
    $stmt->bindParam(':nombre', $nombre);
    $stmt->bindParam(':apellidos', $apellidos);
    $stmt->bindParam(':cuentaCorriente', $cuentaCorriente); 
    $stmt->bindParam(':codu', $codu, PDO::PARAM_INT);

    $stmt->execute();
    
    // Éxito:
    $response['success'] = true;
    $response['message'] = 'Datos del Administrador actualizados correctamente';

} catch (PDOException $e) {
    http_response_code(500);
    $response['message'] = 'Error de BD al actualizar Administrador con JOIN: ' . $e->getMessage();
}

echo json_encode($response);
?>