<?php
header('Content-Type: application/json; charset=utf-8'); // Indicamos que la respuesta será JSON
include 'conexion.php'; // Incluimos la conexión a la base de datos

$username = $_POST['username'] ?? ''; // Recibimos el nombre de usuario
$password = $_POST['password'] ?? ''; // Recibimos la contraseña

if (empty($username) || empty($password)) { 
    echo json_encode(["success" => false, "message" => "Por favor completa todos los campos."]); // Validamos que no estén vacíos
    exit;
}

try {
    // Buscamos el perfil y comprobamos si también está en USUARIO o ADMINISTRADOR
    $sql = "SELECT P.CODU, P.NOMBRE, P.APELLIDOS, P.EMAIL, P.USERNAME, P.TELEFONO, P.CONTRA,
                   U.GENERO, U.NUM_TARJETA,
                   A.CUENTA_CORRIENTE
            FROM PERFIL P
            LEFT JOIN USUARIO U ON P.CODU = U.CODU
            LEFT JOIN ADMINISTRADOR A ON P.CODU = A.CODU
            WHERE P.USERNAME = :username
            LIMIT 1";

    $stmt = $conn->prepare($sql); 
    $stmt->bindParam(':username', $username); // Preparamos y vinculamos el parámetro
    $stmt->execute();
    $usuario = $stmt->fetch(PDO::FETCH_ASSOC); // Obtenemos el usuario

    if ($usuario && $usuario['CONTRA'] === $password) { // Verificamos la contraseña
        //  Si tiene cuenta corriente, es admin
        $esAdmin = !empty($usuario['CUENTA_CORRIENTE']);

        echo json_encode([
            "success" => true,
            "id" => $usuario['CODU'], // Devolvemos los datos del usuario
            "nombre" => $usuario['NOMBRE'], // Nombre
            "apellidos" => $usuario['APELLIDOS'], // Apellidos
            "email" => $usuario['EMAIL'], // Email
            "username" => $usuario['USERNAME'], // Username
            "telefono" => $usuario['TELEFONO'], // Teléfono
            "genero" => $usuario['GENERO'], // Género
            "num_tarjeta" => $usuario['NUM_TARJETA'], // Número de tarjeta
            "cuenta_corriente" => $usuario['CUENTA_CORRIENTE'], // Cuenta corriente (si es admin)
            "is_admin" => $esAdmin // Indicamos si es admin
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "Usuario o contraseña incorrectos"]);
    }

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error en la base de datos"]);
}
?>
