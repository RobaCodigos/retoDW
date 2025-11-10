<?php
// Datos de conexión
$host = "localhost";       // o 127.0.0.1
$dbname = "RETOCRUD";        // nombre de tu base de datos (ajústalo)
$user = "root";            // usuario de MySQL
$pass = "abcd*1234";                // contraseña (por defecto vacía en XAMPP)

// Intentar conexión usando PDO
try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $user, $pass);
    // Configurar errores como excepciones
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    // echo "✅ Conexión exitosa a la base de datos"; // (opcional)
} catch(PDOException $e) {
    die("❌ Error de conexión: " . $e->getMessage());
}
?>
