(function () {
    "use strict";

    const config = window.cellQuestSupabase;
    const status = document.getElementById("resultsStatus");
    const table = document.getElementById("resultsTable");
    const body = document.getElementById("resultsBody");
    const client = window.supabase.createClient(config.url, config.publishableKey);

    document.getElementById("logoutButton").addEventListener("click", async function () {
        await client.auth.signOut();
        window.location.href = "admin.html";
    });

    async function loadResults() {
        const { data: sessionData } = await client.auth.getSession();
        const session = sessionData.session;

        if (!session) {
            window.location.href = "admin.html";
            return;
        }

        const response = await fetch("/.netlify/functions/admin-results", {
            headers: { Authorization: "Bearer " + session.access_token }
        });
        const payload = await response.json();

        if (!response.ok) {
            status.textContent = payload.error || "Could not load results.";
            return;
        }

        if (!payload.submissions.length) {
            status.textContent = "No completed quizzes yet.";
            return;
        }

        payload.submissions.forEach(function (submission) {
            const row = document.createElement("tr");
            const score = submission.total_score + "/" + submission.total_questions;
            const percentage = Math.round(
                submission.total_score / submission.total_questions * 100
            ) + "%";

            [submission.student_name, score, percentage,
                new Date(submission.submitted_at).toLocaleString()
            ].forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });
            body.appendChild(row);
        });

        status.textContent = payload.submissions.length + " completed quiz" +
            (payload.submissions.length === 1 ? "" : "zes") + ".";
        table.hidden = false;
    }

    loadResults().catch(function (error) {
        console.error(error);
        status.textContent = "Could not load results. Please log in again.";
    });
})();
