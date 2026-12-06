let toggle = document.getElementById("toggle");
let password = document.getElementById("password");
let email = document.getElementById("email");
let submit = document.getElementById("submit");
let loginAlert = document.getElementById("login__alert");
toggle.onclick = function() {
    password.type = (password.type == "password") ? "text" : "password"; 
};
submit.onclick = function() {
    if (email.value == "" || password.value == "") {
        loginAlert.style.display = "block";
    } 
    else {
        window.location.href = "main-page.html";
    }
}

