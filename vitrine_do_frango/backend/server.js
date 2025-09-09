// backend/server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import "dotenv/config";
import { v4 as uuidv4 } from "uuid";
import { createClient } from "@supabase/supabase-js";

const supa = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);


const app = express();
app.use(cors());
app.use(express.json());

// ---- healthchecks
app.get("/env-check", (_, res) => {
  res.json({ hasToken: !!process.env.MP_ACCESS_TOKEN, port: process.env.PORT || 3000 });
});
app.get("/", (_, res) => res.send("Vitrine do Frango API ok"));

// ---- criar PIX
app.post("/criar-pix", async (req, res) => {
  try {
    const { valor, descricao, externalRef } = req.body || {};
    console.log("REQ BODY /criar-pix:", req.body);

    // validações básicas
    if (!process.env.MP_ACCESS_TOKEN) {
      return res.status(500).json({ error: "MP_ACCESS_TOKEN não configurado no backend (.env)" });
    }
    const valorNum = Number(valor);
    if (!Number.isFinite(valorNum) || valorNum <= 0) {
      return res.status(400).json({ error: "Campo 'valor' precisa ser número > 0 (ex.: 55.00)" });
    }
    if (typeof descricao !== "string" || !descricao.trim()) {
      return res.status(400).json({ error: "Campo 'descricao' é obrigatório" });
    }

    // idempotência: use o id do seu pedido (externalRef) ou um UUID
    const idemKey = String(externalRef || uuidv4());

    const body = {
      transaction_amount: valorNum,
      description: descricao.trim(),
      payment_method_id: "pix",
      external_reference: idemKey, // mantém alinhado com a idempotência
      payer: { email: "comprador+teste@exemplo.com" } // válido
    };
    console.log("MP BODY:", body, "IDEMPOTENCY:", idemKey);

    const r = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": idemKey
      },
      body: JSON.stringify(body)
    });

    let data = {};
    try { data = await r.json(); } catch {}
    console.log("MP RESP STATUS:", r.status, "DATA:", data);

    if (!r.ok) {
      return res.status(r.status).json({
        error: data?.message || "Erro ao criar pagamento PIX",
        details: data,
        statusCode: r.status
      });
    }

    const tx = data?.point_of_interaction?.transaction_data || {};
    return res.json({
      payment_id: data.id,
      external_reference: data.external_reference,
      status: data.status,                    // deve iniciar como 'pending'
      qr_code: tx.qr_code,                    // copia-e-cola
      qr_code_base64: tx.qr_code_base64,      // imagem
      ticket_url: tx.ticket_url || null       // fallback (página do MP)
    });
  } catch (err) {
    console.error("Catch /criar-pix:", err);
    return res.status(500).json({ error: "Falha ao criar PIX", details: String(err) });
  }
});

// webhook Mercado Pago
app.post("/webhook", async (req, res) => {
  try {
    const { type, data } = req.body || {};
    console.log("Webhook recebido:", req.body);

    if (type !== "payment" || !data?.id) return res.sendStatus(200);

    // consulta detalhes do pagamento
    const r = await fetch(`https://api.mercadopago.com/v1/payments/${data.id}`, {
      headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` }
    });
    const payment = await r.json();

    if (!r.ok) {
      console.error("Erro consultando payment:", r.status, payment);
      return res.sendStatus(200);
    }

    const status = payment.status; // 'approved', 'pending', 'rejected'...
    const externalRef = payment.external_reference;
    const amount = payment.transaction_amount;

    console.log("🔔 Webhook MP:", { payment_id: payment.id, status, externalRef, amount });

    // ✅ Atualizar Supabase se tiver external_reference
    if (externalRef) {
      const { error } = await supa
        .from("orders")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", externalRef);

      if (error) {
        console.error("Erro atualizando pedido:", error);
      } else {
        console.log(`✅ Pedido ${externalRef} atualizado para status: ${status}`);
      }
    }

    res.sendStatus(200);
  } catch (e) {
    console.error("Erro no webhook:", e);
    res.sendStatus(200);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));
