<?php
include 'conexion.php';

// Recibir datos del formulario
$nombre         = $_POST['nombre'] ?? '';
$apellido       = $_POST['apellido'] ?? '';
$email          = $_POST['email'] ?? '';
$username       = $_POST['username'] ?? '';
$numero_tarjeta = $_POST['numero_tarjeta'] ?? '';
$genero         = $_POST['genero'] ?? '';
$telefono       = $_POST['telefono'] ?? '';
$password       = $_POST['password'] ?? '';

// Validar campos vacíos
if (
    empty($nombre) || empty($apellido) || empty($email) ||
    empty($username) || empty($numero_tarjeta) || empty($genero) ||
    empty($telefono) || empty($password)
) {
    echo "<script>alert('Por favor, completa todos los campos.'); window.location='../html/vistaRegistro.html';</script>";
    exit;
}

try {
    // Verificar si el usuario ya existe (por correo o username)
    $check = $conn->prepare("SELECT * FROM PERFIL WHERE username = :username OR email = :email");
    $check->bindParam(':username', $username);
    $check->bindParam(':email', $email);
    $check->execute();

    if ($check->rowCount() > 0) {
        echo "<script>alert('El nombre de usuario o correo ya están registrados.'); window.location='../html/vistaRegistro.html';</script>";
        exit;
    }

    // 1️⃣ Insertar en PERFIL
    $sqlPerfil = "INSERT INTO PERFIL (EMAIL, USERNAME, TELEFONO, CONTRA, NOMBRE, APELLIDOS)
                  VALUES (:email, :username, :telefono, :password, :nombre, :apellido)";
    $stmtPerfil = $conn->prepare($sqlPerfil);
    $stmtPerfil->bindParam(':email', $email);
    $stmtPerfil->bindParam(':username', $username);
    $stmtPerfil->bindParam(':telefono', $telefono);
    $stmtPerfil->bindParam(':password', $password);
    $stmtPerfil->bindParam(':nombre', $nombre);
    $stmtPerfil->bindParam(':apellido', $apellido);
    $stmtPerfil->execute();

    // Obtener el CODU generado
    $codu = $conn->lastInsertId();

    // 2️⃣ Insertar en USUARIO
    $sqlUsuario = "INSERT INTO USUARIO (CODU, GENERO, NUM_TARJETA)
                   VALUES (:codu, :genero, :numero_tarjeta)";
    $stmtUsuario = $conn->prepare($sqlUsuario);
    $stmtUsuario->bindParam(':codu', $codu);
    $stmtUsuario->bindParam(':genero', $genero);
    $stmtUsuario->bindParam(':numero_tarjeta', $numero_tarjeta);
    $stmtUsuario->execute();

    echo "<script>alert('✅ Registro exitoso. Ahora puedes iniciar sesión.'); window.location='../index.html';</script>";

} catch (PDOException $e) {
    echo "Error en la base de datos: " . $e->getMessage();
}
?>
