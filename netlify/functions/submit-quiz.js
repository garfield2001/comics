const headers = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type",
  "access-control-allow-methods": "POST, OPTIONS",
};

function response(statusCode, body) {
  return {
    statusCode,
    headers,
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return response(204, {});
  if (event.httpMethod !== "POST") {
    return response(405, { error: "Method not allowed" });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return response(500, { error: "Submission service is not configured." });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return response(400, { error: "Invalid request." });
  }

  const studentName = String(payload.studentName || "").trim();
  const scores = payload.scores;
  const totalScore = Number(payload.totalScore);

  if (!studentName || studentName.length > 100) {
    return response(400, { error: "Please provide a valid name." });
  }

  if (!scores || typeof scores !== "object" || !Number.isInteger(totalScore) || totalScore < 0 || totalScore > 40) {
    return response(400, { error: "Invalid quiz submission." });
  }

  const result = await fetch(`${supabaseUrl}/rest/v1/quiz_submissions`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      student_name: studentName,
      scores,
      total_score: totalScore,
      total_questions: 40,
    }),
  });

  if (!result.ok) {
    const databaseError = await result.text();
    console.error("Supabase submission failed", databaseError);
    return response(502, {
      error: "Could not save the quiz submission.",
      details: databaseError,
    });
  }

  return response(201, { saved: true });
};
