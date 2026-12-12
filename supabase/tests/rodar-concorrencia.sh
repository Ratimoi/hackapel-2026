#!/usr/bin/env bash
set -euo pipefail

raiz_supabase="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
bin_postgres="$(pg_config --bindir)"
temporario="$(mktemp -d /tmp/hackapel-concorrencia.XXXXXXXX)"

limpar() {
  "$bin_postgres/pg_ctl" -D "$temporario/dados" -m immediate stop >/dev/null 2>&1 || true
  rm -rf -- "$temporario"
}
trap limpar EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

"$bin_postgres/initdb" -D "$temporario/dados" -U postgres --auth=trust \
  --no-locale --encoding=UTF8 >/dev/null
if ! "$bin_postgres/pg_ctl" -D "$temporario/dados" -l "$temporario/postgres.log" \
  -o "-c listen_addresses='' -k $temporario -p 5432" -w start >/dev/null; then
  cat "$temporario/postgres.log" >&2
  exit 1
fi

# A conexão usa somente o socket do banco temporário, sem depender do Supabase remoto.
rodar_sql() {
  "$bin_postgres/psql" -X --host="$temporario" --port=5432 --username=postgres --dbname=postgres \
    --set=ON_ERROR_STOP=1 --quiet --file="$1"
}

rodar_sql "$raiz_supabase/tests/stub.sql"
for migracao in "$raiz_supabase"/migrations/*.sql; do
  rodar_sql "$migracao"
done

rodar_sql "$raiz_supabase/tests/reserva-concorrente.sql"
