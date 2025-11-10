<?php
header('Content-Type: application/json; charset=utf-8');
include 'conexion.php';

// Recibir los datos del formulario
$id        = $_POST['id'] ?? '';
$nombre    = $_POST['nombre'] ?? '';
$apellido  = $_POST['apellido'] ?? '';
$username  = $_POST['username'] ?? '';
$email     = $_POST['email'] ?? '';
$telefono  = $_POST['telefono'] ?? '';
$genero    = $_POST['genero'] ?? '';
$tarjeta   = $_POST['tarjeta'] ?? '';

if (
    empty($id) || empty($nombre) || empty($apellido) ||
    empty($username) || empty($email) || empty($telefono) ||
    empty($genero) || empty($tarjeta)
) {
    echo json_encode(["success" => false, "message" => "⚠️ Todos los campos son obligatorios."]);
    exit;
}

try {
    // 1️⃣ Actualizar datos personales (tabla PERFIL)
    $sqlPerfil = "UPDATE PERFIL 
                  SET NOMBRE = :nombre, APELLIDOS = :apellido, USERNAME = :username,
                      EMAIL = :email, TELEFONO = :telefono
                  WHERE CODU = :id";
    $stmtPerfil = $conn->prepare($sqlPerfil);
    $stmtPerfil->bindParam(':nombre', $nombre);
    $stmtPerfil->bindParam(':apellido', $apellido);
    $stmtPerfil->bindParam(':username', $username);
    $stmtPerfil->bindParam(':email', $email);
    $stmtPerfil->bindParam(':telefono', $telefono);
    $stmtPerfil->bindParam(':id', $id);
    $stmtPerfil->execute();

    // 2️⃣ Actualizar datos de usuario (tabla USUARIO)
    $sqlUsuario = "UPDATE USUARIO 
                   SET GENERO = :genero, NUM_TARJETA = :tarjeta
                   WHERE CODU = :id";
    $stmtUsuario = $conn->prepare($sqlUsuario);
    $stmtUsuario->bindParam(':genero', $genero);
    $stmtUsuario->bindParam(':tarjeta', $tarjeta);
    $stmtUsuario->bindParam(':id', $id);
    $stmtUsuario->execute();

    echo json_encode(["success" => true, "message" => "✅ Datos actualizados correctamente."]);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "❌ Error BD: " . $e->getMessage()]);
}
?>
