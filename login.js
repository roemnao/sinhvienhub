let toggle = document.getElementById("toggle");
let password = document.getElementById("password");
let email = document.getElementById("email");
let submit = document.getElementById("submit");
let alert = document.getElementById("login__alert");
toggle.onclick = function() {
    password.type = (password.type == "password") ? "text" : "password"; 
};
submit.onclick = function() {
    if (email.value == "" || password.value == "") {
        alert.style.display = "block";
    } 
    else {
        window.location.href = "index.html";
    }
}

