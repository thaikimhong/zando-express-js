document.addEventListener("DOMContentLoaded", async () => {
            const savedUser = localStorage.getItem("zandoUser");

            if (savedUser) {
                let user;
                try {
                    user = JSON.parse(savedUser);
                } catch (err) {
                    user = null;
                }

                if (user && user.mobile) {
                    // Verify if the session is still active in the current server instance memory
                    try {
                        const res = await fetch('/api/verify-session', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ mobile: user.mobile })
                        });
                        const data = await res.json();

                        if (data.valid) {
                            // Turn on Logged In UI state
                            document.body.classList.remove("logged-out");
                            document.body.classList.add("logged-in");

                            document.querySelectorAll(".user-display").forEach((element) => {
                                element.textContent = `Hi, ${user.firstname}`;
                            });
                        } else {
                            clearSessionState();
                        }
                    } catch (err) {
                        clearSessionState();
                    }
                } else {
                    clearSessionState();
                }
            } else {
                clearSessionState();
            }

            // Bind logout modal triggers
            document.querySelectorAll(".logout-btn").forEach((button) => {
                button.addEventListener("click", (e) => {
                    e.preventDefault();
                    const logoutModal = new bootstrap.Modal(document.getElementById('logoutConfirmModal'));
                    logoutModal.show();
                });
            });

            // Handle confirming layout click events
            document.getElementById("confirm-logout-btn").addEventListener("click", async () => {
                const savedUser = localStorage.getItem("zandoUser");
                if (savedUser) {
                    try {
                        const user = JSON.parse(savedUser);
                        await fetch('/logout', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ mobile: user.mobile })
                        });
                    } catch (e) { console.error(e); }
                }
                clearSessionState();
                window.location.href = "index.html";
            });
        });

        function clearSessionState() {
            localStorage.removeItem("zandoUser");
            document.body.classList.remove("logged-in");
            document.body.classList.add("logged-out");
        }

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

        // Login Handler Submit Event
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
                    localStorage.setItem("zandoUser", JSON.stringify({
                        firstname: data.user.firstname,
                        mobile: data.user.mobile
                    }));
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

        // Register Form Submission Event Handler Vector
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
                        password: document.getElementById("m-password").value, // Sent explicitly to the API endpoint
                        country: document.getElementById("m-country").value,
                        city: document.getElementById("m-city").value
                    }),
                });
                const data = await res.json();
                if (res.ok) {
                    regSuccess.textContent = data.message;
                    regSuccess.style.display = "block";

                    localStorage.setItem("zandoUser", JSON.stringify({
                        firstname: document.getElementById("m-firstname").value,
                        mobile: document.getElementById("m-mobile").value
                    }));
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