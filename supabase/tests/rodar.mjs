// Roda as migrações, o seed e supabase/tests/p0.sql num Postgres em memória (PGlite),
// com um esquema Supabase simulado (supabase/tests/stub.sql). Não toca em banco remoto.
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const raiz = join(import.meta.dirname, "..");
const migracoes = readdirSync(join(raiz, "migrations"))
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => join("migrations", f));

const etapas = [
  join("tests", "stub.sql"),
  ...migracoes,
  "seed.sql",
  "seed.sql", // A segunda aplicação deve manter os mesmos cenários.
  join("tests", "seed.sql"),
  join("tests", "p0.sql"),
];

const db = new PGlite();
for (const etapa of etapas) {
  try {
    await db.exec(readFileSync(join(raiz, etapa), "utf8"));
    console.log(`ok    ${etapa}`);
  } catch (erro) {
    console.error(`ERRO  ${etapa}\n${erro.message}`);
    process.exit(1);
  }
}
console.log("testes do banco ok");
