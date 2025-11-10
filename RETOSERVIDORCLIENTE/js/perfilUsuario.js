document.addEventListener("DOMContentLoaded", () => {
  const idUsuario = localStorage.getItem("usuario_id");

  if (!idUsuario) {
    alert("No hay usuario logueado. Redirigiendo...");
    window.location.href = "../index.html";
    return;
  }

  // Cargar datos del servidor
  fetch(`../php/obtenerUsuario.php?id=${encodeURIComponent(idUsuario)}`)
  .then(res => res.json())
  .then(data => {
    if (data.error) {
      alert("Error: " + data.error);
      localStorage.clear();
      window.location.href = "../index.html";
      return;
    }

    // ✅ Rellenar los inputs con los datos del usuario
    document.getElementById("nombre").value = data.nombre || '';
    document.getElementById("apellido").value = data.apellidos || ''; // ojo: apellidos en BD
    document.getElementById("username").value = data.username || '';
    document.getElementById("email").value = data.email || '';
    document.getElementById("telefono").value = data.telefono || '';
    document.getElementById("genero").value = data.genero || '';
    document.getElementById("tarjeta").value = data.num_tarjeta || '';
  })
  .catch(err => {
    console.error("Error al obtener datos:", err);
    alert("Error al cargar perfil");
  });


  // Dejar inputs readonly por defecto
  const form = document.getElementById("formPerfil");
  if (form) {
    const inputs = form.querySelectorAll("input, select");
    inputs.forEach(i => i.setAttribute("readonly", "true"));
  }
});

// Modificar / Guardar
function modificarDatos() {
  const btn = document.getElementById("btnModificar");
  const form = document.getElementById("formPerfil");
  if (!form) return;

  // Si botón dice "Modificar" -> habilitar para editar
  if (btn.textContent.trim().toLowerCase() === "modificar") {
    const inputs = form.querySelectorAll("input, select");
    inputs.forEach(i => i.removeAttribute("readonly"));
    btn.textContent = "Guardar";
    btn.classList.add("guardando");
    return;
  }

  // Si botón dice "Guardar" -> enviar datos
  const id = localStorage.getItem("usuario_id");
  if (!id) { alert("Usuario no identificado"); return; }

  const datos = new FormData();
  datos.append("id", id);
  datos.append("nombre", document.getElementById("nombre").value);
  datos.append("apellido", document.getElementById("apellido").value);
  datos.append("username", document.getElementById("username").value);
  datos.append("email", document.getElementById("email").value);
  datos.append("telefono", document.getElementById("telefono").value);
  datos.append("genero", document.getElementById("genero").value);
  datos.append("tarjeta", document.getElementById("tarjeta").value);

  fetch("../php/modificarDatos.php", {
    method: "POST",
    body: datos
  })
    .then(res => res.json())
    .then(resp => {
      if (resp.success) {
        alert(resp.message);
        // volver a readonly
        const inputs = form.querySelectorAll("input, select");
        inputs.forEach(i => i.setAttribute("readonly", "true"));
        btn.textContent = "Modificar";
        btn.classList.remove("guardando");
      } else {
        alert("Error: " + resp.message);
      }
    })
    .catch(err => {
      console.error("Error al guardar:", err);
      alert("Error al guardar los datos");
    });
}

// Eliminar cuenta
function eliminarCuenta() {
    const id = localStorage.getItem("usuario_id");
    if (!id) {
        alert("Usuario no identificado");
        return;
    }

    if (!confirm("¿Seguro que deseas eliminar tu cuenta? Esta acción no se puede deshacer.")) return;

    // Enviar petición POST al PHP
    fetch("../php/eliminar.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `id=${encodeURIComponent(id)}`
    })
    .then(res => res.json())
    .then(resp => {
        console.log(resp); // Para depuración
        if (resp.success) {
            alert(resp.message);
            localStorage.clear();
            window.location.href = "../index.html";
        } else {
            alert("Error: " + resp.message);
        }
    })
    .catch(err => {
        console.error("Error al eliminar:", err);
        alert("Error al intentar eliminar la cuenta.");
    });
}

