document.addEventListener("DOMContentLoaded", async () => {

    // 👇 Forzar que el modal empiece oculto al cargar la página
    const modal = document.getElementById("modalEditar");
    if (modal) modal.classList.add("hidden");

    // -------------------------
    // 1️⃣ DATOS DEL ADMINISTRADOR
    // -------------------------
    const adminFormInputs = document.querySelectorAll("#admin-form input");
    const btnModificarAdmin = document.getElementById("btnModificar");

    // Cargar datos desde localStorage
    const adminDataFromStorage = {
        id: localStorage.getItem("usuario_codu") || "",
        nombre: localStorage.getItem("usuario_nombre") || "",
        apellido: localStorage.getItem("usuario_apellido") || "",
        username: localStorage.getItem("usuario_username") || "",
        email: localStorage.getItem("usuario_email") || "",
        telefono: localStorage.getItem("usuario_telefono") || "",
        cuenta_corriente: localStorage.getItem("cuenta_corriente") || ""
    };

    document.getElementById("NombreAdmin").value = adminDataFromStorage.nombre;
    document.getElementById("ApellidoAdmin").value = adminDataFromStorage.apellido;
    document.getElementById("UsuarioAdmin").value = adminDataFromStorage.username;
    document.getElementById("EmailAdmin").value = adminDataFromStorage.email;
    document.getElementById("TelefonoAdmin").value = adminDataFromStorage.telefono;
    document.getElementById("CuentaCorriente").value = adminDataFromStorage.cuenta_corriente;

    // Modo edición / guardado
    btnModificarAdmin.addEventListener("click", () => {
        if (btnModificarAdmin.textContent === "Modificar") {
            adminFormInputs.forEach(input => input.readOnly = false);
            btnModificarAdmin.textContent = "Guardar";
            btnModificarAdmin.style.backgroundColor = "#28a745";
        } else {
            guardarDatosAdmin();
        }
    });

    async function guardarDatosAdmin() {
        const adminData = {
            id: 3, // CODU fijo del administrador
            nombre: document.getElementById("NombreAdmin").value.trim(),
            apellido: document.getElementById("ApellidoAdmin").value.trim(),
            username: document.getElementById("UsuarioAdmin").value.trim(),
            email: document.getElementById("EmailAdmin").value.trim(),
            telefono: document.getElementById("TelefonoAdmin").value.trim(),
            cuenta_corriente: document.getElementById("CuentaCorriente").value.trim()
        };

        if (!adminData.email || !adminData.cuenta_corriente) {
            return alert("Faltan campos obligatorios: Email o Cuenta Corriente.");
        }

        try {
            const res = await fetch("../php/modificarDatosAdmin.php", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(adminData)
            });

            const resp = await res.json();

            if (resp.success) {
                alert(resp.message);

                // Actualizar localStorage
                localStorage.setItem("usuario_nombre", adminData.nombre);
                localStorage.setItem("usuario_apellido", adminData.apellido);
                localStorage.setItem("usuario_username", adminData.username);
                localStorage.setItem("usuario_email", adminData.email);
                localStorage.setItem("usuario_telefono", adminData.telefono);
                localStorage.setItem("cuenta_corriente", adminData.cuenta_corriente);

                // Volver a modo lectura
                adminFormInputs.forEach(input => input.readOnly = true);
                btnModificarAdmin.textContent = "Modificar";
                btnModificarAdmin.style.backgroundColor = "#1f3b52";
            } else {
                alert("Error al actualizar: " + resp.message);
            }
        } catch (err) {
            console.error(err);
            alert("Error de conexión al guardar los datos del administrador.");
        }
    }

    // -------------------------
    // 2️⃣ CERRAR SESIÓN
    // -------------------------
    document.getElementById("btnLogout").addEventListener("click", () => {
        if (confirm("¿Cerrar sesión?")) {
            localStorage.clear();
            window.location.href = "../index.html";
        }
    });

    // -------------------------
    // 3️⃣ CARGAR USUARIOS
    // -------------------------
    async function cargarUsuarios() {
        try {
            const res = await fetch("../php/listaUsuarios.php");
            const data = await res.json();

            if (!data.success) throw new Error("Error al cargar usuarios");

            const tbody = document.getElementById("usuarios-registrados-body");
            tbody.innerHTML = "";

            data.usuarios.forEach(u => {
                if (u.CODU == localStorage.getItem("usuario_codu")) return;
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><input type="radio" name="selectUser" value="${u.CODU}"></td>
                    <td>${u.EMAIL}</td>
                    <td>${u.USERNAME}</td>
                    <td>${u.TELEFONO}</td>
                    <td>${u.NOMBRE}</td>
                    <td>${u.APELLIDOS}</td>
                    <td>${u.GENERO}</td>
                    <td>${u.NUM_TARJETA}</td>
                `;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error(err);
            alert("Error al cargar usuarios.");
        }
    }

    await cargarUsuarios();

    // -------------------------
    // 4️⃣ MODAL DE USUARIO
    // -------------------------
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

        // 👇 Mostrar modal
        modal.classList.remove("hidden");
    });

    document.getElementById("btnCancelar").addEventListener("click", () => {
        // 👇 Ocultar modal
        modal.classList.add("hidden");
    });

    formEditar.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(formEditar);

        try {
            const res = await fetch("../php/modificarDatos.php", {
                method: "POST",
                body: formData
            });
            const resp = await res.json();

            if (resp.success) {
                alert("Usuario actualizado ✅");
                modal.classList.add("hidden");
                cargarUsuarios();
            } else {
                alert("Error: " + resp.message);
            }
        } catch (err) {
            console.error(err);
            alert("Error de conexión al guardar cambios.");
        }
    });

    // -------------------------
    // 5️⃣ ELIMINAR USUARIO
    // -------------------------
    document.getElementById("btnEliminarUser").addEventListener("click", async () => {
        const selected = document.querySelector("input[name='selectUser']:checked");
        if (!selected) return alert("Selecciona un usuario primero.");
        const coduAEliminar = selected.value;

        if (!confirm(`¿Eliminar usuario con CODU: ${coduAEliminar}?`)) return;

        try {
            const formData = new FormData();
            formData.append('id', coduAEliminar); // 👈 importante: coincide con PHP

            const res = await fetch("../php/eliminar.php", {
                method: "POST",
                body: formData
            });
            const resp = await res.json();

            if (resp.success) {
                alert(resp.message);
                cargarUsuarios();
            } else {
                alert("Error: " + resp.message);
            }
        } catch (err) {
            console.error(err);
            alert("Error de conexión al eliminar usuario.");
        }
    });

});
