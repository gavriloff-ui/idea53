import EmbeddedPostgres from 'embedded-postgres';
import fs from 'node:fs';
const dir = './.pgdata-real';
const pg = new EmbeddedPostgres({ databaseDir: dir, user: 'postgres', password: 'postgres', port: 5433, persistent: true });
if (!fs.existsSync(`${dir}/PG_VERSION`)) await pg.initialise();
await pg.start();
console.log('Postgres ready on 127.0.0.1:5433');
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, async () => { await pg.stop(); process.exit(0); });
