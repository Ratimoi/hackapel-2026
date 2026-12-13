import { chromium } from "playwright";
import { createRequire } from "node:module";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync, mkdtempSync, openSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import http from "node:http";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
const project = createRequire(import.meta.url);
const artifacts = mkdtempSync(join(tmpdir(), "hackapel-reserva-"));
(async () => {
  const db = new PGlite();
  for (const file of [
    "tests/stub.sql",
    ...readdirSync("supabase/migrations")
      .sort()
      .map((n) => "migrations/" + n),
    "seed.sql",
  ])
    await db.exec(readFileSync("supabase/" + file, "utf8"));
  const uid = "00000000-0000-4000-8000-000000000101",
    loc = "00000000-0000-4000-8000-000000000001",
    id = "00000000-0000-4000-8000-0000000000a1";
  await db.query(
    "insert into auth.users(id,email,aud,role) values ($1,'camila@example.test','authenticated','authenticated')",
    [uid],
  );
  await db.query(
    "update public.necessidades set meta=10, reservado=0, entregue=0 where id=$1",
    [id],
  );
  const user = {
    id: uid,
    email: "camila@example.test",
    aud: "authenticated",
    role: "authenticated",
    app_metadata: {},
    user_metadata: { nome: "Camila" },
  };
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token =
    [
      { alg: "HS256", typ: "JWT" },
      { sub: uid, exp, role: "authenticated" },
    ]
      .map((x) => Buffer.from(JSON.stringify(x)).toString("base64url"))
      .join(".") + ".dGVzdA";
  const server = http.createServer(async (req, res) => {
    try {
      const u = new URL(req.url, "http://localhost"),
        path = u.pathname.split("/").pop();
      let result = [],
        raw = "";
      for await (const chunk of req) raw += chunk;
      if (path === "token") {
        assert.equal(JSON.parse(raw).email, user.email);
        result = {
          user,
          access_token: token,
          refresh_token: "test",
          token_type: "bearer",
          expires_in: 3600,
          expires_at: exp,
        };
      } else if (path === "user") result = user;
      else if (path === "profiles")
        result = [{ papel: "cidadao", nome: "Camila" }];
      else if (path === "reservar") {
        const data = JSON.parse(raw);
        assert.equal(req.headers.authorization, "Bearer " + token);
        assert.equal(data.p_necessidade, id);
        result = await db.transaction(async (t) => {
          await t.exec("set local role authenticated");
          await t.query("select set_config('request.jwt.claim.sub',$1,true)", [
            uid,
          ]);
          return (
            await t.query("select * from public.reservar($1,$2)", [
              id,
              data.p_quantidade,
            ])
          ).rows;
        });
      } else if (
        path === "necessidades" ||
        path === "locais" ||
        path === "reservas"
      ) {
        const l = (
            await db.query("select * from public.locais where id=$1", [loc])
          ).rows[0],
          n = (
            await db.query("select * from public.necessidades where id=$1", [
              id,
            ])
          ).rows[0];
        if (path === "necessidades") result = [{ ...n, locais: l }];
        if (path === "locais") result = [{ ...l, necessidades: [n] }];
        if (path === "reservas")
          result = (
            await db.query(
              "select * from public.reservas where necessidade_id=$1",
              [id],
            )
          ).rows.map((r) => ({ ...r, necessidade: { ...n, local: l } }));
      }
      if (Array.isArray(result) && req.headers.accept?.includes("pgrst.object"))
        result = result[0] ?? null;
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify(result));
    } catch (e) {
      console.error(e.message);
      res.writeHead(500);
      res.end("{}");
    }
  });
  await new Promise((r) => server.listen(41321, "127.0.0.1", r));
  const next = spawn(
    process.execPath,
    [
      project.resolve("next/dist/bin/next"),
      "dev",
      "-H",
      "127.0.0.1",
      "-p",
      "41322",
    ],
    {
      env: {
        ...process.env,
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:41321",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
        NEXT_TELEMETRY_DISABLED: "1",
      },
      stdio: [
        "ignore",
        openSync(join(artifacts, "next.log"), "w"),
        openSync(join(artifacts, "next.err"), "w"),
      ],
      detached: true,
    },
  );
  let browser;
  try {
    const base = "http://127.0.0.1:41322";
    for (let i = 0; i < 90; i++) {
      try {
        if ((await fetch(base + "/login")).ok) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 500));
    }
    browser = await chromium.launch();
    const page = await browser.newPage({
      viewport: { width: 375, height: 812 },
    });
    page.setDefaultTimeout(20000);
    await page.goto(base + "/login");
    await page.getByLabel("E-mail").fill(user.email);
    await page.getByLabel(/Senha/).fill("teste-local");
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.waitForURL("**/conta");
    const detail = base + "/locais/" + loc;
    await page.goto(detail);
    await page.getByText("0 reservados · faltam 10", { exact: true }).waitFor();
    await page.getByRole("link", { name: "Reservar", exact: true }).click();
    for (let i = 0; i < 3; i++)
      await page.getByRole("button", { name: "Aumentar quantidade" }).click();
    await page.getByRole("button", { name: "Reservar 4 e gerar QR" }).click();
    await page.getByRole("heading", { name: "Reserva confirmada" }).waitFor();
    const qr = page.getByRole("img", {
      name: /QR da reserva, código [0-9]{6}$/,
    });
    await qr.waitFor();
    assert(await qr.evaluate((i) => i.complete && i.naturalWidth > 0));
    const code = (await qr.getAttribute("alt")).slice(-6);
    await page
      .getByText(code.slice(0, 3) + " " + code.slice(3), { exact: true })
      .waitFor();
    const row = (
      await db.query(
        "select quantidade,codigo from public.reservas where user_id=$1",
        [uid],
      )
    ).rows;
    assert.equal(row.length, 1);
    assert.equal(row[0].codigo, code);
    assert.equal(row[0].quantidade, 4);
    await page.screenshot({
      path: join(artifacts, "confirmacao.png"),
      fullPage: true,
    });
    await page.goto(detail);
    await page.getByText("4 reservados · faltam 6", { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => innerWidth), 375);
    await page.screenshot({
      path: join(artifacts, "saldo.png"),
      fullPage: true,
    });
    console.log(artifacts);
    console.log(
      "PASS: Chromium 375 px; 10 disponíveis, 4 reservados, QR carregado, código igual ao SQL, saldo 6.",
    );
  } finally {
    await browser?.close();
    process.kill(-next.pid, "SIGTERM");
    server.closeAllConnections();
    server.close();
    await db.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
