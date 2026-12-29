let count = 0;

const button = document.getElementById("add");
const display = document.getElementById("counter");

button.addEventListener("click", function () {
    count = count + 1;
    display.textContent = count;
});
