

function showProfile(name,avatar) {
    document.getElementById("profileAvatar").src = avatar;
    document.getElementById("profileName").textContent = name;
    document.getElementById("userName").textContent = name;
    if (avatar) document.getElementById("avatar").src = avatar;
}


async function loadweb(){
    
    const nameInput = document.getElementById("nameInput");
    const avatarPreview = document.getElementById("avatarPreview");
    let reader;

    let avatar = "";
    let userName = "";
    const user = await loadUserData();
    if (user) {
        avatar = user.avatar_url || "";
        userName = user.user_name || "";
        document.getElementById("fullname").value = user.fullname || "";
        document.getElementById("email").value = user.email || "";
        document.getElementById("mssv").value = user.mssv ? String(user.mssv).padStart(8, "0") : "";
        showProfile(userName || "User name", avatar);
    }

    document.getElementById("fullname").onchange = function(){
        if (!this.reportValidity()) return;
        saveUserData({fullname: this.value});
    }
    document.getElementById("email").onchange = function(){
        if (!this.reportValidity()) return;
        saveUserData({email: this.value});
    }
    document.getElementById("mssv").onchange = function(){
        if (!this.reportValidity()) return;
        const mssv = Number(this.value);
        saveUserData({mssv: this.value.trim() && !Number.isNaN(mssv) ? mssv : null});
    }
    document.getElementById("editProfileBtn").onclick = function () {
        nameInput.value = userName;
        avatarPreview.src = avatar;
        document.getElementById("editProfile").showModal();
    };
    document.getElementById("cancelBtn").onclick = function () {
        document.getElementById("editProfile").close();
    };

    document.getElementById("avatarInput").onchange = function () {
        reader = new FileReader();
        reader.onload = function(){
            avatarPreview.src = reader.result;
        }
        reader.readAsDataURL(this.files[0]);
    };
    

    document.getElementById("editProfileForm").onsubmit = async function (tmp) {
        tmp.preventDefault();

        await saveUserData({ user_name: nameInput.value.trim() });
        const file = document.getElementById("avatarInput").files[0];
        if (file) avatar = await saveAvatar(file);

        userName = nameInput.value.trim();
        showProfile(userName, avatar);
        document.getElementById("editProfile").close();
    };
    document.getElementById("changePassword").onclick = function(){
        location.href = "reset.html";
    }

}
loadweb();