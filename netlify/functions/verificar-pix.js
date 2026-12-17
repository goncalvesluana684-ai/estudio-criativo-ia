exports.handler = async (event) => {
  const id = event.queryStringParameters?.id;
  const token = process.env.MP_ACCESS_TOKEN || process.env.MP_ACCES_TOKEN || process.env.Mp_acces_token;
  if (!id || !token) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Parâmetros ausentes' }) };
  }
  try {
    const resp = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await resp.json();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: data.id, status: data.status })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
