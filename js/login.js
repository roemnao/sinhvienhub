const toggle = document.getElementById("toggle");
const password = document.getElementById("password");
const email = document.getElementById("email");
const submit = document.getElementById("submit");
const loginAlert = document.getElementById("login__alert");
const google = document.getElementById("google");

toggle.onclick = function() {
    password.type = (password.type == "password") ? "text" : "password"; 
};
submit.onclick = function() {
    loginAlert.style.display = "block";
}
google.onclick = async function() {
    await db.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: "https://svhub.vercel.app/event" },
    });
};


db.auth.getSession().then(async function(result) {
    if (result.data.session) location.href = "event.html";
});

loadEvents().then(function(events){
    createEventCard("eventCard--mini", events, 2, "events");
});
