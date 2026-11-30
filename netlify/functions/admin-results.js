const headers = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, content-type",
  "access-control-allow-methods": "GET, OPTIONS",
};

function response(statusCode, body) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return response(204, {});
  if (event.httpMethod !== "GET") return response(405, { error: "Method not allowed" });

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const token = (event.headers.authorization || "").replace(/^Bearer\s+/i, "");

  if (!supabaseUrl || !serviceRoleKey || !token) {
    return response(401, { error: "You must be logged in." });
  }

  const userResponse = await fetch(supabaseUrl + "/auth/v1/user", {
    headers: { apikey: serviceRoleKey, Authorization: "Bearer " + token },
  });

  if (!userResponse.ok) return response(401, { error: "Your login session has expired." });

  const resultsResponse = await fetch(
    supabaseUrl + "/rest/v1/quiz_submissions?select=student_name,total_score,total_questions,submitted_at&order=submitted_at.desc",
    { headers: { apikey: serviceRoleKey, Authorization: "Bearer " + serviceRoleKey } }
  );

  if (!resultsResponse.ok) {
    console.error("Could not load submissions", await resultsResponse.text());
    return response(502, { error: "Could not load quiz results." });
  }

  return response(200, { submissions: await resultsResponse.json() });
};
