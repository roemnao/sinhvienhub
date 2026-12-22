

function showProfile(name,avatar) {
    document.getElementById("profileAvatar").style.backgroundImage = avatar ? "url(" + avatar + ")" : "";
    document.getElementById("profileName").textContent = name;
    document.getElementById("userName").textContent = name;
    if (avatar) document.getElementById("avatar").src = avatar;
}


function loadweb(){
    
    const nameInput = document.getElementById("nameInput");
    const avatarPreview = document.getElementById("avatarPreview");
    let reader;
    let avatar = "";
    let userName = "";
    loadUserData().then(function(user){
        avatar = user.data.avatar;
        userName = user.data.user_name;
    })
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

        showProfile(nameInput.value.trim(), avatar);
        document.getElementById("editProfile").close();
    };

    loadUserData().then(function(user){
        if (!user) return;
        avatar = user.avatar_url || "";
        showProfile(user.user_name || "User name", avatar);
    });
}
loadweb();