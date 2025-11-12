function cerrarSesion(){
  if (confirm("¿Deseas cerrar sesión?")) {
    localStorage.clear();
    window.location.href = "../index.html";
  }
}
