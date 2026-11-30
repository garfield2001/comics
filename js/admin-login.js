(function () {
    "use strict";

    const form = document.getElementById("adminLoginForm");
    const status = document.getElementById("adminLoginStatus");
    const config = window.cellQuestSupabase;

    if (!form || !status || !config || config.url.includes("PASTE_") || config.publishableKey.includes("PASTE_")) {
        if (status) status.textContent = "Admin login still needs its Supabase browser configuration.";
        return;
    }

    const client = window.supabase.createClient(config.url, config.publishableKey);

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        status.textContent = "Logging in...";

        const { error } = await client.auth.signInWithPassword({
            email: document.getElementById("adminEmail").value.trim(),
            password: document.getElementById("adminPassword").value
        });

        if (error) {
            status.textContent = "Login failed. Check the email and password.";
            return;
        }

        status.textContent = "Login successful. The results dashboard will be added next.";
    });
})();
