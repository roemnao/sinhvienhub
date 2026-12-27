const loginAlert = document.getElementById("login__alert");
const signupDialog = document.getElementById("signupDialog");
const signupAlert = document.getElementById("signupAlert");
const forgotAlert = document.getElementById("forgotAlert");

document.getElementById("toggle").onclick = function() {
    document.getElementById("password").type = (password.type == "password") ? "text" : "password"; 
};
document.getElementById("loginForm").onsubmit = async function(e) {
    e.preventDefault();
    const result = await db.auth.signInWithPassword({
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    });
    if (result.error) {
        if (result.error.message.includes("not confirmed")) {
            loginAlert.textContent = "*Email chưa được xác nhận, hãy bấm link trong thư xác nhận*";
        }
        else {
            loginAlert.textContent = "*Đăng nhập thất bại, email hoặc mật khẩu không đúng vui lòng thử lại*";
        }
        loginAlert.style.display = "block";
        return; 
    }
    location.href = "event.html";
}
 document.getElementById("google").onclick = async function() {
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


document.getElementById("openSignup").onclick = function(e) {
    e.preventDefault();
    signupAlert.style.display = "none";
    signupDialog.showModal();
};
document.getElementById("signupCancel").onclick = function() {
    signupDialog.close();
};

document.getElementById("signupForm").onsubmit = async function(e) {
    e.preventDefault();
    const signupPassword = document.getElementById("signupPassword").value;
    signupAlert.style.display = "block";
    if (signupPassword.length < 6) {
        signupAlert.textContent = "*Mật khẩu phải có ít nhất 6 ký tự*";
        return;
    }
    if (signupPassword != document.getElementById("signupConfirm").value) {
        signupAlert.textContent = "*Mật khẩu nhập lại không khớp*";
        return;
    }

    const result = await db.auth.signUp({ email: document.getElementById("signupEmail").value.trim(), password: signupPassword });
    if (result.error) {
        if (result.error.message.includes("rate limit")) {
            signupAlert.textContent = "*Gửi email quá nhiều lần, vui lòng thử lại sau 1 giờ*";
        }
        else {
            signupAlert.textContent = "*" + result.error.message + "*";
        }
        return;
    }
    else if (result.data.user?.identities?.length == 0) {
        signupAlert.textContent = "*Email này đã được đăng ký, hãy đăng nhập hoặc dùng Quên mật khẩu*";
        return;
    }
    else {
        signupAlert.style.color = "#8bffb0";
        signupAlert.textContent = "Đăng ký thành công! Hãy kiểm tra email để xác nhận tài khoản.";
        document.getElementById("signupSubmit").style.display = "none";
        document.getElementById("signupCancel").textContent = "Tiếp tục";
    }
};

document.getElementById("openForgot").onclick = function(e) {
    e.preventDefault();
    forgotAlert.style.display = "none";
    document.getElementById("forgotDialog").showModal();
};
document.getElementById("forgotCancel").onclick = function() {
    document.getElementById("forgotDialog").close();
};

document.getElementById("forgotForm").onsubmit = async function(e) {
    e.preventDefault();
    forgotAlert.style.display = "block";
    forgotAlert.style.color = "";

    const result = await db.auth.resetPasswordForEmail(document.getElementById("forgotEmail").value.trim(), {
        redirectTo: "https://svhub.vercel.app/reset"
    });
    if (result.error) {
        if (result.error.message.includes("rate limit")) {
            forgotAlert.textContent = "*Gửi email quá nhiều lần, vui lòng thử lại sau 1 giờ*";
        }
        else {
            forgotAlert.textContent = "*" + result.error.message + "*";
        }
        return;
    }
    forgotAlert.style.color = "#8bffb0";
    forgotAlert.textContent = "Đã gửi! Hãy kiểm tra email để đặt lại mật khẩu.";
    document.getElementById("forgotSubmit").style.display = "none";
    document.getElementById("forgotCancel").textContent = "Đóng";
};
