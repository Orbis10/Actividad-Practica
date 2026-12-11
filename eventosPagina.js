const foto = document.querySelector("section img");
if (foto) {
    foto.addEventListener("mouseover", () => foto.style.transform = "scale(1.05)");
    foto.addEventListener("mouseout", () => foto.style.transform = "scale(1)");
}

const video = document.querySelector("section iframe");
if (video) {
    video.addEventListener("mouseover", () => video.style.transform = "scale(1.05)");
    video.addEventListener("mouseout", () => video.style.transform = "scale(1)");
}

const titulo = document.querySelector("header h1");
if (titulo) {
    titulo.addEventListener("mouseover", () => titulo.style.transform = "scale(1.05)");
    titulo.addEventListener("mouseout", () => titulo.style.transform = "scale(1)");
    titulo.addEventListener("dblclick", () => {
        titulo.textContent = titulo.textContent === "SAMUEL ORBES"
            ? "¡BIENVENIDO!"
            : "SAMUEL ORBES";
    });
}
