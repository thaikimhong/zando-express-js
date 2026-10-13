// UI/JS/auth-session.js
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
            // Verify session with the active backend instance memory map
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

    // Bind logout triggers (Works on any page)
    document.querySelectorAll(".logout-btn").forEach((button) => {
        button.addEventListener("click", (e) => {
            e.preventDefault();
            // Look for the logout confirm modal. If it exists on the page, show it.
            const modalEl = document.getElementById('logoutConfirmModal');
            if (modalEl) {
                const logoutModal = new bootstrap.Modal(modalEl);
                logoutModal.show();
            } else {
                // Fallback direct confirmation if modal structure isn't added to subpages
                if (confirm("Are you sure you want to sign out of your Zando account?")) {
                    executeLogout();
                }
            }
        });
    });

    // Handle modal logout confirmation click events if present
    const confirmLogoutBtn = document.getElementById("confirm-logout-btn");
    if (confirmLogoutBtn) {
        confirmLogoutBtn.addEventListener("click", executeLogout);
    }
});

async function executeLogout() {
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
    window.location.href = "index.html"; // Redirect back to home page after logout
}

function clearSessionState() {
    localStorage.removeItem("zandoUser");
    document.body.classList.remove("logged-in");
    document.body.classList.add("logged-out");
}