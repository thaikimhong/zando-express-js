document.addEventListener("DOMContentLoaded", () => {
    const savedUser = localStorage.getItem("zandoUser");
    if (savedUser) {
        let user;
        try {
            user = JSON.parse(savedUser);
        } catch (err) {
            user = null;
        }

        document.body.classList.remove("logged-out");
        document.body.classList.add("logged-in");
        document.querySelectorAll(".user-display").forEach((element) => {

            if (user?.username) {
                element.textContent = `Hi, ${user.username}`;
            } else if (user?.phone) {
                element.textContent = `Hi, ${user.phone}`;
            }
        });
    } else {
        document.body.classList.remove("logged-in");
        document.body.classList.add("logged-out");
    }
    document.querySelectorAll(".logout-btn").forEach((button) => {
        button.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("zandoUser");
            window.location.href = "index.html";
        });
    });
});

function switchAuthTab(panelState) {
    const loginForm = document.getElementById('modal-login-form');
    const registerForm = document.getElementById('modal-register-form');
    const tabLogin = document.getElementById('modal-tab-login');
    const tabRegister = document.getElementById('modal-tab-register');

    if (panelState === 'login') {
        loginForm.classList.remove('d-none');
        registerForm.classList.add('d-none');
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
    } else {
        loginForm.classList.add('d-none');
        registerForm.classList.remove('d-none');
        tabLogin.classList.remove('active');
        tabRegister.classList.add('active');
    }
}

document.getElementById("modal-eye-login").addEventListener("click", () => {
    const inputField = document.getElementById("login-password");
    inputField.type = inputField.type === "password" ? "text" : "password";
});

document.getElementById("modal-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const loginError = document.getElementById("modal-login-error");
    loginError.style.display = "none";
    try {
        const res = await fetch("/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                phone: document.getElementById("login-phone").value,
                password: document.getElementById("login-password").value,
            }),
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem("zandoUser", JSON.stringify({ phone: document.getElementById("login-phone").value }));
            window.location.href = data.redirect;
        } else {
            loginError.textContent = data.message;
            loginError.style.display = "block";
        }
    } catch (err) {
        loginError.textContent = "Error executing action. Please try again later.";
        loginError.style.display = "block";
    }
});

document.getElementById("modal-register-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const regError = document.getElementById("modal-reg-error");
    const regSuccess = document.getElementById("modal-reg-success");
    regError.style.display = "none";
    regSuccess.style.display = "none";

    try {
        const res = await fetch("/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                gender: document.querySelector('input[name="modal-gender"]:checked').value,
                firstname: document.getElementById("m-firstname").value,
                lastname: document.getElementById("m-lastname").value,
                mobile: document.getElementById("m-mobile").value,
                email: document.getElementById("m-email").value,
                country: document.getElementById("m-country").value,
                city: document.getElementById("m-city").value
            }),
        });
        const data = await res.json();
        if (res.ok) {
            regSuccess.textContent = data.message;
            regSuccess.style.display = "block";
            setTimeout(() => { window.location.href = data.redirect; }, 1200);
        } else {
            regError.textContent = data.message;
            regError.style.display = "block";
        }
    } catch (err) {
        regError.textContent = "Error executing action. Please try again later.";
        regError.style.display = "block";
    }
});