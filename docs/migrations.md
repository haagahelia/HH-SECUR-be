# Database migrations

How the database structure of HH-SECUR-be is changed. No earlier experience with migrations is needed.

> **The three things to remember**
>
> 1. **Never edit a migration that has been merged. Add a new one.**
> 2. A change to a model always comes with a migration.
> 3. The migration commands change **whatever database your `.env` points to**. Check `DB_HOST` before you run them.

## Official documentation

| Topic | Link |
|---|---|
| Migrations in Sequelize 6 (**start here**) | <https://sequelize.org/docs/v6/other-topics/migrations/> |
| `queryInterface`, the functions used inside migrations | <https://sequelize.org/docs/v6/other-topics/query-interface/> |
| `queryInterface`, all methods and options | <https://sequelize.org/api/v6/class/src/dialects/abstract/query-interface.js~queryinterface> |
| Sequelize CLI, the migration tool | <https://github.com/sequelize/cli> |
| sequelize-typescript, used by the models | <https://github.com/sequelize/sequelize-typescript> |
| MariaDB `ALTER TABLE` | <https://mariadb.com/kb/en/alter-table/> |
| MariaDB statements that commit immediately | <https://mariadb.com/kb/en/sql-statements-that-cause-an-implicit-commit/> |
| `mariadb-dump`, for backups | <https://mariadb.com/kb/en/mariadb-dump/> |

The official guides run commands as `npx sequelize-cli ...`. In this project use the [npm scripts](#5-everyday-commands) instead. The CLI's `model:generate` and seeders are not used here.

## Contents

1. [How migrations work](#1-how-migrations-work)
2. [Good practices](#2-good-practices)
3. [Where things are](#3-where-things-are)
4. [Setting up your environment](#4-setting-up-your-environment)
5. [Everyday commands](#5-everyday-commands)
6. [Changing the schema](#6-changing-the-schema)
7. [Checking for schema drift](#7-checking-for-schema-drift)
8. [The baseline](#8-the-baseline)
9. [Seed data and migrations](#9-seed-data-and-migrations)
10. [Deployment](#10-deployment)
11. [Backups and restore](#11-backups-and-restore)
12. [Troubleshooting](#12-troubleshooting)
13. [Known issues and design choices](#13-known-issues-and-design-choices)

---

## 1. How migrations work

The **schema** is the structure of the database: its tables, columns and keys. A **migration** is a small file that makes one change to it. Think of it as a git commit for the database.

Each migration has two functions: `up` makes the change and `down` undoes it.

```js
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('report', 'description', { type: Sequelize.STRING, allowNull: true });
  },
  async down(queryInterface) {
    await queryInterface.sequelize.query('ALTER TABLE `report` DROP COLUMN `description`');
  },
};
```

- The files are in `db/migrations/`. Their names start with a timestamp and they run **oldest first**.
- The database keeps a list of the migrations it has run, in the table `SequelizeMeta`.
- `npm run migrate` runs only the files that are not on that list. An empty database gets all of them, an existing one only the new ones, and the data stays.
- The server never changes the schema by itself. On start it checks that no migration is waiting, and stops if one is.

Three things are easy to mix up:

| | Where | What it does |
|---|---|---|
| **Models** | `src/data/models/*.ts` | Describe how the **code** sees the tables |
| **Migrations** | `db/migrations/*.js` | Change the **real database** |
| **Seed data** | `addDataToAllTables()` | Fills in fixed **content**: option lists, countries, organizations ([section 9](#9-seed-data-and-migrations)) |

Models and migrations must be changed together. A new model field without a migration means the code expects a column that does not exist. A migration without a model change means the code never uses the new column.

> **A failed migration is not rolled back.** MariaDB applies each schema change immediately, even inside a transaction. If a migration fails halfway, the first half stays and the migration is not recorded as done. So keep migrations small, and take a backup before one that deletes or rewrites data.

## 2. Good practices

**Never edit a merged migration.** A database only remembers the file *name*. If you change the contents, databases that already ran the file never see the change, while new databases do, so they silently end up different. Write a new migration instead ([6.5](#65-fixing-a-mistake)).

The rules (code comments refer to them by number):

1. **Never edit, rename or delete a merged migration.** Add a new one. A renamed file counts as new and runs again.
2. **Change the model and write the migration in the same pull request.**
3. **One small change per migration**, named after what it does (`add-description-to-report`, not `update1`).
4. **Write a real `down`**, or make it throw an error that says why undoing is impossible.
5. **Never run `migrate:undo` or delete the database on a shared environment.**
6. **Back up before a migration that deletes or rewrites data** ([section 11](#11-backups-and-restore)).
7. **Test locally before you push:** run it, undo it, run it again, and [check for drift](#7-checking-for-schema-drift). A push to `dev` is deployed automatically.
8. **Do not import models or application code into a migration.** They change over time, the migration must keep doing the same thing. Use `queryInterface` and SQL.
9. **A migration must work with the previous version of the application**, because both can run at once during a deployment. Adding is safe (a table, a nullable column, an index). Renaming or removing takes [several deployments](#63-more-examples).
10. **Never use `sync()` or `drop()` on a real database.** They are only for scratch (throwaway) databases.
11. **Name the character set in every new table:** `charset: 'utf8mb4'`.
12. **Never refer to a foreign key by its name.** Servers name them differently. Look the name up in `information_schema`, as `add-report-status` does.

## 3. Where things are

| Path | What it is | Edit? |
|---|---|---|
| `db/migrations/` | The migration files | Add new ones only |
| `db/baseline.sql` | The SQL run by the first migration | Never |
| `.sequelizerc`, `db/config.js` | Folder and connection settings of the migration tool. Uses the same `DB_*` variables as the app. | Rarely |
| `scripts/migrate.js` | What `npm run migrate` runs. Holds a database lock, so two containers starting at once cannot run the same migration. | Rarely |
| `src/utils/schemaCheck.ts` | Stops the server if a migration is waiting | Rarely |
| `scripts/sync-schema.ts`, `scripts/schema-diff.sh` | The [drift check](#7-checking-for-schema-drift) | Rarely |
| `scripts/test-seed.ts` | The [seed test](#testing-the-seed) | Rarely |
| `scripts/clean-baseline.js` | Was used to create `baseline.sql` | No need |
| `.gitattributes` | Keeps `*.sh` files working when checked out on Windows | Rarely |

The migrations so far:

| File | What it does | What `down` does |
|---|---|---|
| `20261115184302-baseline.js` | Creates the first 24 tables ([section 8](#8-the-baseline)) | Refuses |
| `20261116101512-add-report-status.js` | Table `report_status`, column `report.report_status_id` | Drops both, statuses are lost |
| `20261117180000-ensure-utf8mb4.js` | Converts the database to the utf8mb4 character set if needed | Nothing |
| `20261208121041-add-report-main-organization.js` | Column `report.main_organization_id` | Drops it, the values are lost |

The tables and columns are described in [database_model.md](database_model.md).

## 4. Setting up your environment

The recommended setup is **MariaDB in Docker** and the backend running on your machine. You need Git, Node.js 22 or newer, and Docker Desktop running (`docker info` must work).

### 4.1 First-time setup

Run all commands in the project root.

```bash
npm ci
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
```

Fill in the database values in `.env`:

| Variable | Value | Note |
|---|---|---|
| `DB_HOST` | `localhost` | |
| `DB_PORT` | `3306`, or `3307` if 3306 is taken | See [4.3](#43-port-3306-is-already-in-use) |
| `DB_USERNAME` | For example `hh_secur_user` | **Not `root`**, the database container would not start |
| `DB_PASSWORD` | Any password | **Not empty**, or the user is never created |
| `DB_DATABASE` | For example `hh_secur` | |
| `MARIADB_ROOT_PASSWORD` | Any password | Required |
| `DB_SSL` | Leave out locally | `true` only for remote databases that require SSL |

Never commit `.env`. MariaDB reads the username, passwords and database name **only when the database is first created**. If you change them later, run `npm run db:reset`.

Then start the database, create the tables and start the backend:

```bash
docker compose -f docker-compose-dbbe.yaml up -d --wait hh_secur_db_service
npm run migrate
npm run dev
```

Check that it works:

- The log ends with `API running on 3000`.
- `npm run migrate:status` shows `up` (= applied) for every migration.
- `curl http://localhost:3000/status` returns `{"ok":true}` (in PowerShell use `curl.exe`).

To look inside the database (replace `hh_secur` with your `DB_DATABASE`):

```bash
docker exec -it hh_secur_db_container sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" hh_secur'
```

For example `SHOW TABLES;` (26 tables, including `SequelizeMeta`), then `exit`.

### 4.2 Other situations

- **You pulled a new migration:** nothing special, `npm run dev` runs it first.
- **You want an empty local database again:** `npm run db:reset`. It deletes all local data.
- **Backend and database both in Docker:** `docker compose -f docker-compose-dbbe.yaml up --build`. The backend container migrates on start. See the Docker Compose guide in the [README](../README.md).
- **Your own MariaDB server instead of Docker:** create an empty database and a user with full rights on it, put them in `.env`, run `npm run migrate`. Some commands in this guide assume the Docker container.

### 4.3 Port 3306 is already in use

If another MariaDB or MySQL runs on your machine, `localhost:3306` reaches **that one**, not Docker. The typical sign is `Access denied` although the password is right.

Check what is listening: `Get-NetTCPConnection -LocalPort 3306 -State Listen` (PowerShell) or `lsof -i :3306` (macOS/Linux). To use another port, set `DB_PORT=3307` in `.env` and run:

```bash
docker compose -f docker-compose-dbbe.yaml up -d --wait hh_secur_db_service
```

## 5. Everyday commands

| Goal | Command |
|---|---|
| Run the waiting migrations (safe to repeat) | `npm run migrate` |
| See what has run (`up` = applied, `down` = waiting) | `npm run migrate:status` |
| Create a new migration file (the `--` is required) | `npm run migrate:new -- add-description-to-report` |
| Undo the latest migration (**local only**) | `npm run migrate:undo` |
| Delete and rebuild the local database (**local only**) | `npm run db:reset` |
| Start the database | `docker compose -f docker-compose-dbbe.yaml up -d --wait hh_secur_db_service` |
| Stop it, keeping the data | `docker compose -f docker-compose-dbbe.yaml down` |

`npm run dev` and `npm start` run `npm run migrate` automatically first.

> `migrate`, `migrate:undo` and `npm run dev` have **no protection**. If `.env` points to Azure or Rahti, they change that database, even with migrations that are not merged.

## 6. Changing the schema

### 6.1 Steps

1. Change the **model** in `src/data/models/`.
2. Create the migration: `npm run migrate:new -- <what-it-does>`.
3. Write `up` and `down`.
4. Test: `npm run migrate`, check the result, `npm run migrate:undo`, check again, `npm run migrate`.
5. Update the seed data if needed ([section 9](#9-seed-data-and-migrations)).
6. Run the [drift check](#7-checking-for-schema-drift).
7. Update [database_model.md](database_model.md).
8. Commit the model and the migration **together**.

Migrations use the **real table and column names** in the database, not the TypeScript property names. Tables are singular `snake_case` (`report_snapshot`) and foreign keys are `<name>_id`. Timestamps are **not consistent**: `funding`, `report`, `report_snapshot` and `user` use `created_at` / `updated_at`, the other tables `createdAt` / `updatedAt`.

### 6.2 Example: add a column

Reports get an optional `description` (a made-up example).

In `src/data/models/Report.ts`, after the last column field:

```ts
@AllowNull(true)
@Column({
    type: DataType.STRING,
    field: "description",
})
declare description: string | null;
```

In the new migration file:

```js
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('report', 'description', {
      type: Sequelize.STRING,
      allowNull: true,
      after: 'main_organization_id', // same position as in the model
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query('ALTER TABLE `report` DROP COLUMN `description`');
  },
};
```

Two traps:

- **Without `after`** the column lands at the end of the table, and the drift check reports a difference.
- **Do not use `queryInterface.removeColumn`.** Here it fails with `Cannot delete property 'meta' of [object Array]`. Drop columns with SQL as above. If the column has a foreign key, drop the key first (see the `down` of `add-report-main-organization`).

### 6.3 More examples

**Create a table.** Column and key names must match the model. This matches a model with `@Unique({ name: "example_code_unique" })` on `code`.

```js
async up(queryInterface, Sequelize) {
  await queryInterface.createTable('example', {
    id: { type: Sequelize.BIGINT, primaryKey: true, autoIncrement: true, allowNull: false },
    code: { type: Sequelize.STRING, allowNull: false },
    createdAt: { type: Sequelize.DATE, allowNull: false },
    updatedAt: { type: Sequelize.DATE, allowNull: false },
  }, { charset: 'utf8mb4' });
  await queryInterface.addConstraint('example', { type: 'unique', fields: ['code'], name: 'example_code_unique' });
},
async down(queryInterface) {
  await queryInterface.dropTable('example');
},
```

**Add an index** (add it to the model's `indexes` option too, as `Organization.ts` does):

```js
async up(queryInterface) {
  await queryInterface.addIndex('report', ['user_id', 'created_at'], { name: 'report_user_id_created_at_idx' });
},
async down(queryInterface) {
  await queryInterface.removeIndex('report', 'report_user_id_created_at_idx');
},
```

**Change data** (a *data migration*). Back up first.

```js
async up(queryInterface) {
  await queryInterface.sequelize.query('UPDATE organization SET country_code = UPPER(country_code)');
},
async down() {
  throw new Error('Cannot be undone, the old values are gone. Restore from a backup.');
},
```

**Reading rows inside a migration** needs a query type. Without it the query fails with `Cannot delete property 'meta' of [object Array]`, even though the official examples leave it out:

```js
const rows = await queryInterface.sequelize.query('SELECT id FROM report', { type: Sequelize.QueryTypes.SELECT });
```

**Add a required (NOT NULL) column to a table with rows:** give it a default value, or add it as nullable, fill it, and make it NOT NULL in a later migration.

**Rename or remove a column** in separate deployments: (1) add the new column and copy the data, (2) switch the code to it, (3) drop the old column in a later migration.

### 6.4 If a migration fails halfway

The part that ran stays, and the migration is not recorded. **Locally:** fix the file and run `npm run db:reset`. **On a shared database:** stop and ask your team. Check what was applied, then undo it by hand or restore the backup. If the file is already merged, check whether it succeeded on another database before you change it: if it did, rule 1 applies.

### 6.5 Fixing a mistake

- **The migration exists only on your machine:** `npm run migrate:undo`, edit the file, `npm run migrate`.
- **It is merged, or has run on a shared database:** leave it alone and write a new migration.

For example, `description` should have been long text. Do not edit `add-description-to-report`. Create `change-description-to-text`, and update the model to `DataType.TEXT`:

```js
async up(queryInterface) {
  await queryInterface.sequelize.query('ALTER TABLE `report` MODIFY `description` TEXT NULL');
},
async down(queryInterface) {
  await queryInterface.sequelize.query('ALTER TABLE `report` MODIFY `description` VARCHAR(255) NULL');
},
```

### 6.6 Older migrations that check first

`add-report-status` and `add-report-main-organization` check whether their table or column already exists before creating it, because some databases already had them. **New migrations do not need this.**

## 7. Checking for schema drift

**Drift** means the models and the migrations describe different databases, usually because one was changed without the other. The check builds one empty database from the migrations and another from the models, and compares them.

**1. Create the two scratch databases.** Open a root shell in the database container:

```bash
docker exec -it hh_secur_db_container sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD"'
```

Run this, with your `DB_USERNAME` in the last line, then `exit`:

```sql
DROP DATABASE IF EXISTS hh_secur_baseline;
DROP DATABASE IF EXISTS hh_secur_migrated;
CREATE DATABASE hh_secur_baseline;
CREATE DATABASE hh_secur_migrated;
GRANT ALL PRIVILEGES ON `hh\_secur\_%`.* TO 'hh_secur_user'@'%';
```

**2. Build and compare.**

```bash
# one database from the migrations
DB_DATABASE=hh_secur_migrated npm run migrate

# one from the models
DB_DATABASE=hh_secur_baseline npx tsx scripts/sync-schema.ts

# add an empty SequelizeMeta to the second, so it does not show as a difference
docker exec hh_secur_db_container sh -c 'echo CREATE TABLE hh_secur_baseline.SequelizeMeta LIKE hh_secur_migrated.SequelizeMeta | MYSQL_PWD=$MARIADB_ROOT_PASSWORD mariadb -uroot'

# compare
docker cp scripts/schema-diff.sh hh_secur_db_container:/tmp/schema-diff.sh
docker exec hh_secur_db_container sh /tmp/schema-diff.sh hh_secur_baseline hh_secur_migrated
```

In PowerShell, replace each `DB_DATABASE=name command` with two lines, `$env:DB_DATABASE = "name"` and then `command`. When you are done, run `Remove-Item Env:DB_DATABASE`.

The result should be `SCHEMAS IDENTICAL`, otherwise the differences are listed. Only the structure is compared, not data or foreign key names.

Never run `npm run migrate` on the database built from the models: it already has every column, so the migrations fail.

## 8. The baseline

The first migration, the **baseline**, creates the 24 tables that existed when the project started using migrations. Its SQL, `db/baseline.sql`, was generated from the models (the header of `scripts/clean-baseline.js` explains how). **Never edit or regenerate it.** Later changes are in later migrations.

| The database | What the baseline does |
|---|---|
| is empty | Creates the tables |
| already has all 24 tables and their columns | Changes nothing, only records itself in `SequelizeMeta` |
| has only some of the tables, or columns are missing | Stops with an error that lists what is missing |

It cannot be undone, because that would delete the whole database.

## 9. Seed data and migrations

On every start, after the schema check, `addDataToAllTables()` (`src/utils/utils.ts`) inserts the fixed data: default users, option lists, about 179 countries and 330 organizations. It looks each row up, updates it if it exists and creates it if not.

What this means in practice:

- **The code wins.** Seeded countries and organizations are rewritten on every start, so edits made through the API (`PATCH /countries/{id}`, `PATCH /organizations/{id}`) are **lost at the next restart**. Tell your admins.
- The passwords of the default users are also reset from the environment variables on every start.
- Seeded rows are **never deleted**. Removing or renaming one (its `code`) needs a data migration, because saved reports refer to it.
- If one seed step fails, the steps after it are skipped. The API keeps running and the log shows `Seeding failed`.

Rules for changing the seed:

- Keep seed data in `addDataToAllTables()`, not in migrations or CLI seeders.
- It runs against real data, so it must be safe to repeat: never delete rows or clear values that users or the application own.

### Testing the seed

Run this after changing the seed code. The test seeds a scratch database repeatedly, including the full list of about 10 900 organizations, and checks that existing data survives. It takes about a minute.

Create the database once, in the root shell from [section 7](#7-checking-for-schema-drift):

```sql
CREATE DATABASE IF NOT EXISTS hh_secur_scratch_seed;
GRANT ALL PRIVILEGES ON `hh\_secur\_%`.* TO 'hh_secur_user'@'%';
```

Then:

```bash
DB_DATABASE=hh_secur_scratch_seed npm run migrate
DB_DATABASE=hh_secur_scratch_seed npx tsx scripts/test-seed.ts | tail -5
```

In PowerShell set `$env:DB_DATABASE` as in section 7 and use `Select-Object -Last 5` instead of `tail -5`. The last lines say `PASSED` or `FAILED` with the reasons.

## 10. Deployment

| Environment | How it is deployed |
|---|---|
| **Azure** (dev) | `.github/workflows/azure-backend-dev.yml` builds the image and updates the Container App `hh-secur-be-dev` (resource group `hh-secur-i-rg`) on **every push to `dev`** |
| **Rahti** | Builds `dev` (and `main` for Rahti-main). Credentials are in the team's Teams channel (DevOps > Shared). |

Their database and deployment settings are not in this repository.

On start the container runs `npm start`, which runs the migrations, starts the server, checks the schema and runs the seed. If a platform uses another start command, it must still run `npm run migrate` first. A failed migration or an unreachable database stops the container, with the reason in its log.

**When a deployment contains a migration:**

1. If it deletes or rewrites data, back up first.
2. Keep **one replica** (the lock covers migrations, not the seed).
3. The database user needs the rights `CREATE`, `ALTER`, `DROP`, `INDEX` and `REFERENCES`.
4. **Read the container log afterwards.** A green GitHub Actions run does not mean the migration succeeded.

## 11. Backups and restore

A backup you have never restored cannot be trusted, so test it. For the local Docker database (replace `hh_secur` with your `DB_DATABASE`):

```bash
# back up
docker exec hh_secur_db_container sh -c 'mariadb-dump -uroot -p"$MARIADB_ROOT_PASSWORD" hh_secur > /tmp/backup.sql'
docker cp hh_secur_db_container:/tmp/backup.sql backup.sql

# test the backup by restoring it into a new database
docker exec hh_secur_db_container sh -c 'echo CREATE DATABASE hh_secur_restore_test | MYSQL_PWD=$MARIADB_ROOT_PASSWORD mariadb -uroot'
docker cp backup.sql hh_secur_db_container:/tmp/backup.sql
docker exec hh_secur_db_container sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" hh_secur_restore_test < /tmp/backup.sql'
```

For a remote database: `mariadb-dump -h <host> -P <port> -u <user> -p --ssl <database>`. Backups contain real data and password hashes, so keep them out of git and chats.

## 12. Troubleshooting

| Problem | Cause and fix |
|---|---|
| `Access denied ... (using password: NO)` | `DB_PASSWORD` is empty or `.env` is missing. Fix it, then `npm run db:reset`. |
| `Access denied ... (using password: YES)` | Another database is on port 3306 ([4.3](#43-port-3306-is-already-in-use)), or you changed passwords after the database was created (`npm run db:reset`). |
| `ECONNREFUSED` | The database is not running, or `DB_HOST` / `DB_PORT` is wrong. |
| `failed to connect to the docker API` | Start Docker Desktop. |
| The database container exits at once | `DB_USERNAME=root`, or `MARIADB_ROOT_PASSWORD` is missing. |
| `Unable to find migrations path` | Run the command in the project root. |
| `migration(s) have not been run` or `SequelizeMeta does not exist` | Run `npm run migrate`. On a server, look for the migration error earlier in the log. |
| `Table already exists` or `Duplicate column name` | The database already has the change: it was made by hand, or a migration failed halfway ([6.4](#64-if-a-migration-fails-halfway)). |
| `Cannot delete property 'meta' of [object Array]` | From `removeColumn`: use SQL ([6.2](#62-example-add-a-column)). From a `SELECT`: add a query type ([6.3](#63-more-examples)). |
| `The baseline cannot be undone` | Expected. |
| `Baseline: ... only some of the 24 tables` or `columns differ` | The database is incomplete or very old. Locally: `npm run db:reset`. Shared: do not touch it, ask your team. |
| `Could not get the migration lock` | Another migration has been running for over 120 s. Check whether it is stuck. |
| `Incorrect string value` | A table does not use utf8mb4. `npm run migrate` converts older ones; for a new table see rule 11. |
| `Seeding failed` | A seed step failed and later ones were skipped. Fix the error shown under the message and restart. |
| `WHERE parameter "code" has invalid "undefined" value` | The report has no status, see [section 13](#13-known-issues-and-design-choices). |
| `Data too long for column` | Text over 255 characters, see [section 13](#13-known-issues-and-design-choices). |
| `\r` errors from `schema-diff.sh` | Windows line endings. Check the file out again. |

## 13. Known issues and design choices

**Open issues** (as of 2026-12-08):

| Issue | Where | Suggested fix |
|---|---|---|
| A report without a status (older reports) cannot be updated unless the request includes `reportstatus` | `patchReportTransaction` in `src/services/reportTransactions.ts` | Default to `option1` |
| One failing seed step skips the rest | `addDataToAllTables()` | Handle errors per step |
| `report_snapshot` text columns hold 255 characters. Longer text gives a 500 error that shows the SQL. | `ReportSnapshot.ts` | Migrate them to `TEXT` |
| Migration commands run against shared databases without asking | `scripts/migrate.js`, `migrate:undo` | Require confirmation when `DB_HOST` is not local |
| Nothing checks migrations automatically | `.github/workflows/` | CI job: migrate, drift check, seed test |
| `sequelize-cli` and `dotenv` are dev dependencies, so installing with `--omit=dev` breaks `npm start` | `package.json` | Move them to `dependencies` |
| Any failed check says the database "has never been migrated" | `src/utils/schemaCheck.ts` | Include the original error |
| Some organization names lost their special characters (`Bihac`) | `src/utils/organizations.ts` | Restore them, utf8mb4 supports them now |
| Redundant commented-out `@Index` blocks (the unique keys already exist) | `ReportCollaborationType.ts`, `ConsortiumOrganization.ts` | Remove them |
| Not about migrations, but important: `/defaultuser`, `/defaultadmin` and `/testcode` need no login | Routes | Protect or remove them |

**Why it works this way:**

- **Sequelize CLI** was chosen because the project already uses Sequelize (Umzug was the alternative). It has no locking, so `scripts/migrate.js` adds it.
- Migrations are **plain `.js`** files, so they need no build step.
- The server **stops** if the schema is out of date, because requests would fail anyway. A failed seed does **not** stop it, because the API still works with the existing data.
