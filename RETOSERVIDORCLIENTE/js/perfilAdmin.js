document.addEventListener("DOMContentLoaded", async () => {
  // 🧍 Datos del admin
  document.getElementById("NombreAdmin").value = localStorage.getItem("usuario_nombre") || "";
  document.getElementById("ApellidoAdmin").value = localStorage.getItem("usuario_apellido") || "";
  document.getElementById("UsuarioAdmin").value = localStorage.getItem("usuario_username") || "";
  document.getElementById("EmailAdmin").value = localStorage.getItem("usuario_email") || "";
  document.getElementById("TelefonoAdmin").value = localStorage.getItem("usuario_telefono") || "";
  document.getElementById("CuentaCorriente").value = localStorage.getItem("cuenta_corriente") || "";

  // 🚪 Logout
  document.getElementById("btnLogout").addEventListener("click", () => {
    if (confirm("¿Cerrar sesión?")) {
      localStorage.clear();
      window.location.href = "../index.html";
    }
  });

  // 📥 Cargar usuarios
  const res = await fetch("../php/listaUsuarios.php");
  const data = await res.json();

  if (!data.success) {
    alert("Error al cargar usuarios");
    return;
  }

  const tbody = document.getElementById("usuarios-registrados-body");
  tbody.innerHTML = "";
  data.usuarios.forEach(u => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="radio" name="selectUser" value="${u.CODU}"></td>
      <td>${u.EMAIL}</td>
      <td>${u.USERNAME}</td>
      <td>${u.TELEFONO}</td>
      <td>${u.NOMBRE}</td>
      <td>${u.APELLIDOS}</td>
      <td>${u.GENERO}</td>
      <td>${u.NUM_TARJETA}</td>`;
    tbody.appendChild(tr);
  });

  // ✏️ Abrir modal de edición
  const modal = document.getElementById("modalEditar");
  const formEditar = document.getElementById("formEditarUsuario");
  document.getElementById("btnModificarUser").addEventListener("click", () => {
    const selected = document.querySelector("input[name='selectUser']:checked");
    if (!selected) return alert("Selecciona un usuario primero.");
    const row = selected.closest("tr");
    const cells = row.querySelectorAll("td");

    document.getElementById("editCODU").value = selected.value;
    document.getElementById("editEmail").value = cells[1].textContent;
    document.getElementById("editUsername").value = cells[2].textContent;
    document.getElementById("editTelefono").value = cells[3].textContent;
    document.getElementById("editNombre").value = cells[4].textContent;
    document.getElementById("editApellidos").value = cells[5].textContent;
    document.getElementById("editGenero").value = cells[6].textContent;
    document.getElementById("editTarjeta").value = cells[7].textContent;

    modal.classList.remove("hidden");
  });

  document.getElementById("btnCancelar").addEventListener("click", () => {
    modal.classList.add("hidden");
  });

    //  Guardar cambios de usuario
  formEditar.addEventListener("submit", e => {
    e.preventDefault();
    const formData = new FormData(formEditar);

    fetch("../php/modificarUsuario.php", {
      method: "POST",
      body: formData
    })
      .then(r => r.json())
      .then(resp => {
        if (resp.success) {
          alert("Usuario actualizado correctamente");
          modal.classList.add("hidden");
          location.reload();
        } else {
          alert("Error: " + resp.message);
        }
      })
      .catch(err => console.error("Error:", err));
  });
});
