const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, "public");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp"
};

const leads = [];

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendJson(res, 404, { error: "Arquivo nao encontrado." });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    res.end(content);
  });
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";

    req.on("data", (chunk) => {
      data += chunk;

      if (data.length > 1e6) {
        reject(new Error("Payload muito grande."));
        req.destroy();
      }
    });

    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

function isValidLead(payload) {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const required = ["name", "email", "phone"];
  return required.every((field) => typeof payload[field] === "string" && payload[field].trim().length >= 3);
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = requestUrl.pathname;

  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  if (pathname === "/api/health" && req.method === "GET") {
    sendJson(res, 200, {
      status: "ok",
      leadsInMemory: leads.length,
      updatedAt: new Date().toISOString()
    });
    return;
  }

  if (pathname === "/api/leads" && req.method === "GET") {
    sendJson(res, 200, {
      total: leads.length,
      items: leads
    });
    return;
  }

  if (pathname === "/api/leads" && req.method === "POST") {
    try {
      const rawBody = await collectBody(req);
      const payload = JSON.parse(rawBody || "{}");

      if (!isValidLead(payload)) {
        sendJson(res, 400, {
          error: "Preencha nome, email e WhatsApp corretamente."
        });
        return;
      }

      const lead = {
        id: leads.length + 1,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone.trim(),
        company: typeof payload.company === "string" ? payload.company.trim() : "",
        createdAt: new Date().toISOString()
      };

      leads.unshift(lead);

      sendJson(res, 201, {
        message: "Cadastro recebido com sucesso.",
        lead
      });
    } catch (error) {
      sendJson(res, 400, {
        error: "Nao foi possivel processar o cadastro."
      });
    }
    return;
  }

  const safePath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(publicDir, safePath));

  if (!filePath.startsWith(publicDir)) {
    sendJson(res, 403, { error: "Acesso negado." });
    return;
  }

  serveFile(res, filePath);
});

server.listen(PORT, () => {
  console.log(`Servidor ativo em http://localhost:${PORT}`);
});
