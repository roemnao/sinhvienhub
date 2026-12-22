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
    const session = result.data.session;
    if (!session) return;

    const data = await loadUserData();
    if (!data.user_id) {                          
        const meta = session.user.user_metadata;
        await saveUserData({
            user_name: meta.full_name || "user",
            email: session.user.email,
            avatar_url: meta.avatar_url || "https://uqfcdqsrqytejjrbjdan.supabase.co/storage/v1/object/public/avatars/avatermeme.jpg",
            role: "user"
        });
    }
    location.href = "event.html";
});

loadEvents().then(function(events){
    createEventCard("eventCard--mini", events, 2, "events");
});
