document.querySelector("#year").textContent = new Date().getFullYear();
const figure = document.querySelector("figure");
const controls = figure.querySelector('[role="group"]');
controls.hidden = false;
const buttons = controls.querySelectorAll("button");
const caption = figure.querySelector("small");
const daytime = caption.textContent;

buttons.forEach((button, index) => {
  button.addEventListener("click", () => {
    const night = index === 1;
    figure.classList.toggle("night", night);
    buttons.forEach((item) =>
      item.setAttribute("aria-pressed", String(item === button)),
    );
    caption.textContent = night
      ? "A bateria fornece energia para a casa à noite."
      : daytime;
  });
});
