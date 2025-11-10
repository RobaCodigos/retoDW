document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form"); 
  if (!form) return;

  let esCorrecto = false; // Para evitar múltiples envíos

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // Prevenir envío por defecto

    while (!esCorrecto) { // Bucle hasta éxito o error definitivo
      const formData = new FormData(form); // Recoger datos del formulario

      try {
        const res = await fetch("php/login.php", { //usamos el fecth para enviar los datos al servidor
          method: "POST", // Método POST
          body: formData // Datos del formulario
        });

        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();

        if (data.success) {
          esCorrecto = true;

          // Guardar datos comunes
          localStorage.setItem("usuario_id", data.id); // ID del usuario
          localStorage.setItem("usuario_nombre", data.nombre || ""); // Nombre
          localStorage.setItem("usuario_apellido", data.apellidos || ""); // Apellidos
          localStorage.setItem("usuario_email", data.email || ""); // Email
          localStorage.setItem("usuario_username", data.username || ""); // Username
          localStorage.setItem("usuario_telefono", data.telefono || ""); // Teléfono
          localStorage.setItem("usuario_genero", data.genero || ""); // Género
          localStorage.setItem("usuario_tarjeta", data.num_tarjeta || ""); // Nº Tarjeta
          localStorage.setItem("es_admin", data.is_admin); // Tipo de usuario

          // Si es admin, guarda también la cuenta corriente
          if (data.is_admin && data.cuenta_corriente) {
            localStorage.setItem("cuenta_corriente", data.cuenta_corriente);
          }

          // Redirigir según tipo
          if (data.is_admin) {
            alert("Bienvenido Administrador");
            window.location.href = "html/vistaAdmin.html";
          } else {
            alert("Inicio de sesión exitoso");
            window.location.href = "html/vistaUsuario.html";
          }

        } else {
          alert(data.message || "Usuario o contraseña incorrectos"); // Mensaje de error
          const pass = form.querySelector("input[type='password']");
          if (pass) pass.value = "";
          break;
        }
      } catch (err) {
        console.error("Error en el login:", err);
        alert("Hubo un problema al iniciar sesión. Inténtalo más tarde.");
        break;
      }
    }
  });
});
