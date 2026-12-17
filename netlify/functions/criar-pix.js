exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }
  const token = process.env.MP_ACCESS_TOKEN || process.env.MP_ACCES_TOKEN || process.env.Mp_acces_token;
  if (!token) {
    return { statusCode: 500, body: JSON.stringify({ error: 'MP_ACCESS_TOKEN não configurado na Netlify' }) };
  }

  try {
    const { plan, email, userName } = JSON.parse(event.body || '{}');
    const PRICES = { Semanal: 14.90, Mensal: 39.90, Anual: 289.00 };
    const amount = PRICES[plan];
    if (!amount) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Plano inválido' }) };
    }

    const resp = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': `${Date.now()}-${Math.random().toString(36).slice(2)}`
      },
      body: JSON.stringify({
        transaction_amount: amount,
        description: `Estúdio Criativo IA - Plano ${plan}`,
        payment_method_id: 'pix',
        payer: {
          email: email || 'cliente@estudio.ai',
          first_name: userName || 'Criador'
        }
      })
    });

    const data = await resp.json();
    if (!resp.ok) {
      return { statusCode: resp.status, body: JSON.stringify({ error: data.message || 'Erro Mercado Pago' }) };
    }

    const tx = data.point_of_interaction?.transaction_data || {};
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: data.id,
        status: data.status,
        qr_code: tx.qr_code || '',
        qr_code_base64: tx.qr_code_base64 || '',
        ticket_url: tx.ticket_url || ''
      })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
