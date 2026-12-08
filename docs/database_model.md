# Database

Database serves two main functions. First is to provide data needed for risk calculation form and second is to store risk calculation reports including a snapshot of the calculation results.

## How the schema is managed

The models in `src/data/models/` describe the tables for the code. The actual database structure is created and changed by **migrations** in `db/migrations/`, see [migrations.md](migrations.md). This document describes the schema **after these migrations**: the baseline, `add-report-status`, `ensure-utf8mb4` and `add-report-main-organization` (25 tables, plus `SequelizeMeta` where the migration tool records what has run). `db/baseline.sql` holds only the first 24 tables as they were when migrations were introduced, so it does not show `report_status`, `report.report_status_id` or `report.main_organization_id`.

A change to a table is always a change to the model **and** a new migration, in the same pull request. Update this file when tables or columns are added, changed or removed.

## Table explanations

### Miscallaneous

    - user: report owner, report creator, authentication

### Risk calculation

    - report: risk calculation report. `report.main_organization_id` (optional) references the main partner organization in `organization`

    - report_snapshot: snapshot of risk calculation results

    - report_status: status of a report (planned, accepted, rejected, in progress, finished), referenced by `report.report_status_id` (optional)

### Form page content

    - hh_role: Haaga-Helia's role in collaboration

    - duration: Duration of the collaboration

    - contract_info: Status of written agreement for the collaboration

    - collaboration_type: Type of collaboraiton

    - collaboration_history: Previous history with collaboration partners

    - ethics_assessment: Assessment of potential ethical risks involved in the collaboration

    - consortium_type: Whether consortium consist of 2 organizations or more

    - organization: Partnership organization, World Higher Education Database used as source for known organizations

    - organization_type: Type of the partner organization (university, research institute, company, NGO, other)

    - country: Country involved in collaboration with scraped data used for risk factors

    - dual_use: Likelihood of use of collaboration resources for military purposes

    - personal_information: Likelihood of transfer of personal information to partner organizations or Countries

    - funding_option: Extarnal funding in collaboration

    - funding_exchange: Whether external funding is in euros or another currency

    - funding_source: Type of organization that provides the external funding

    - funding_history: Previous history with the funding organization

    - liability: Scope Haaga-Helia's financial liability for the collaboration 

### Helper tables

    - funding: combined list of funding choices related to a specific report

    - consortium: consortium for a specific project

    - consortium_organization: organizations in a specific consortium

    - report_collaboration_type: collaboration type choices for a specific report

## Relational model

```mermaid
erDiagram
    user |o--o{ report : "user_id"
    country |o--o{ report : "country_id"
    consortium |o--o{ report : "consortium_id"
    funding |o--o{ report : "funding_id"
    organization |o--o{ report : "main_organization_id"
    report_status |o--o{ report : "report_status_id"
    organization_type |o--o{ report : "organization_type_id"
    hh_role |o--o{ report : "hhrole_id"
    duration |o--o{ report : "duration_id"
    contract_info |o--o{ report : "contract_info_id"
    collaboration_history |o--o{ report : "collaboration_history_id"
    ethics_assessment |o--o{ report : "ethics_assessment_id"
    dual_use |o--o{ report : "dual_use_id"
    personal_information |o--o{ report : "personal_information_id"
    liability |o--o{ report : "liability_id"
    report ||--o{ report_snapshot : "report_id"
    report ||--o{ report_collaboration_type : "report_id"
    collaboration_type ||--o{ report_collaboration_type : "collaboration_type_id"
    consortium_type |o--o{ consortium : "consortium_type_id"
    consortium ||--o{ consortium_organization : "consortium_id"
    organization ||--o{ consortium_organization : "organization_id"
    country |o--o{ organization : "country_id"
    funding_option ||--o{ funding : "funding_option_id"
    funding_source |o--o{ funding : "funding_source_id"
    funding_history |o--o{ funding : "funding_history_id"
    funding_exchange |o--o{ funding : "funding_exchange_id"
```

The files `files/HH-SECUR-i_relational_model.png` and `.drawio` are an older version of this diagram. They are **outdated** and are not updated with the migrations.

## What happens on delete

| When this is deleted | Effect |
|---|---|
| `report` | Its `report_snapshot` and `report_collaboration_type` rows are deleted with it |
| `consortium` or `organization` | The `consortium_organization` rows are deleted with it |
| `collaboration_type` | The `report_collaboration_type` rows are deleted with it |
| `funding_option` | Refused while a `funding` row uses it |
| Any other referenced row | The referring column is set to `NULL` |

## Expanded table description

Timestamp columns are named `createdAt` / `updatedAt` in most tables and `created_at` / `updated_at` in `funding`, `report`, `report_snapshot` and `user`.

### report

A saved risk report and its form choices.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| name | varchar(255) | No | Project name, unique |
| collaboration_history_id | bigint | Yes | Foreign key to `collaboration_history` |
| consortium_id | bigint | Yes | Foreign key to `consortium` |
| contract_info_id | bigint | Yes | Foreign key to `contract_info` |
| country_id | bigint | Yes | Foreign key to `country` |
| dual_use_id | bigint | Yes | Foreign key to `dual_use` |
| duration_id | bigint | Yes | Foreign key to `duration` |
| ethics_assessment_id | bigint | Yes | Foreign key to `ethics_assessment` |
| hhrole_id | bigint | Yes | Foreign key to `hh_role` |
| liability_id | bigint | Yes | Foreign key to `liability` |
| funding_id | bigint | Yes | Foreign key to `funding` |
| organization_type_id | bigint | Yes | Foreign key to `organization_type` |
| personal_information_id | bigint | Yes | Foreign key to `personal_information` |
| user_id | bigint | Yes | Foreign key to `user`, the report owner |
| report_status_id | bigint | Yes | Foreign key to `report_status`. Added by `add-report-status`, empty on reports older than it |
| main_organization_id | bigint | Yes | Foreign key to `organization`, the main partner. Added by `add-report-main-organization` |
| created_at | datetime | No | Creation time |
| updated_at | datetime | No | Last update time |

### report_snapshot

The calculated results of a report. The code keeps one per report (the database does not enforce it). The risk columns hold 0 to 3, where 0 means invalid or missing; the range is checked by the model, not the database.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| report_id | bigint | No | Foreign key to `report` |
| name | varchar(255) | No | Report name at the time of saving |
| owner_username | varchar(255) | No | Owner username sent in the request |
| creator_username | varchar(255) | No | Creator username sent in the request, used to decide who may edit the report |
| organization_name | varchar(255) | No | Free-text organization name (legacy field, usually empty) |
| additional_information | varchar(255) | No | Free text, at most 255 characters |
| organization_other | varchar(255) | No | Description when the organization type is "other" |
| collaboration_other | varchar(255) | No | Description when the collaboration type is "other" |
| collaboration | int | No | Overall collaboration risk |
| country_overall | int | No | Overall country risk |
| country_corruption | int | No | Corruption risk |
| country_security | int | No | Security risk |
| country_academic_freedom | int | No | Academic freedom risk |
| country_political_stability | int | No | Political stability risk |
| country_development | int | No | Development risk |
| country_gdpr | int | No | GDPR risk |
| country_sanctions | int | No | Sanctions risk |
| country_rule_of_law | int | No | Rule of law risk |
| organization | int | No | Organization risk |
| financial_overall | int | No | Overall financial risk |
| financial_exchange | int | No | Currency exchange risk |
| financial_scope | int | No | Risk from the size of the own liability |
| dual_use | int | No | Dual use (military use) risk |
| ethics | int | No | Ethical risk |
| created_at | datetime | No | Creation time |
| updated_at | datetime | No | Last update time |

### user

A user of the system.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| username | varchar(255) | No | Unique |
| email | varchar(255) | No | Unique |
| password_hash | varchar(255) | No | bcrypt hash |
| role | varchar(255) | No | `user` or `admin` |
| created_at | datetime | No | Creation time |
| updated_at | datetime | No | Last update time |

### country

A destination country and its risk indicators. `code`, `name_fi` and `name_en` are each unique.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| code | varchar(255) | No | 3-letter country code |
| name_fi | varchar(255) | No | Finnish name |
| name_en | varchar(255) | No | English name |
| data_year | int | No | Year of the source data |
| corruption | decimal(5,2) | No | Corruption indicator |
| security | int | No | Security level |
| political_stability | decimal(4,2) | No | Political stability indicator, at most 99.99 |
| academic_freedom | decimal(4,3) | No | Academic freedom indicator |
| development | int | No | Development rank |
| gdpr | int | No | GDPR level |
| sanctions | int | No | Sanctions level |
| rule_of_law | decimal(9,8) | No | Rule of law indicator |
| createdAt | datetime | No | Creation time |
| updatedAt | datetime | No | Last update time |

### organization

A partner organization. A name (Finnish and English separately) is unique within a country.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| country_id | bigint | Yes | Foreign key to `country` |
| code | varchar(255) | Yes | Unique identifier of seeded organizations |
| name_fi | varchar(255) | No | Finnish name |
| name_en | varchar(255) | No | English name |
| country_code | varchar(255) | No | 3-letter country code |
| added_manually | tinyint(1) | No | True for organizations added by users |
| createdAt | datetime | No | Creation time |
| updatedAt | datetime | No | Last update time |

### consortium

The consortium of one report.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| consortium_type_id | bigint | Yes | Foreign key to `consortium_type` |
| createdAt | datetime | No | Creation time |
| updatedAt | datetime | No | Last update time |

### consortium_organization

Organizations in a consortium (many-to-many). The pair is unique.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| consortium_id | bigint | No | Foreign key to `consortium` |
| organization_id | bigint | No | Foreign key to `organization` |
| createdAt | datetime | No | Creation time |
| updatedAt | datetime | No | Last update time |

### report_collaboration_type

Collaboration types chosen for a report (many-to-many). The pair is unique.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| report_id | bigint | No | Foreign key to `report` |
| collaboration_type_id | bigint | No | Foreign key to `collaboration_type` |
| createdAt | datetime | No | Creation time |
| updatedAt | datetime | No | Last update time |

### funding

The funding choices of one report.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| funding_option_id | bigint | No | Foreign key to `funding_option` |
| funding_source_id | bigint | Yes | Foreign key to `funding_source` |
| funding_history_id | bigint | Yes | Foreign key to `funding_history` |
| funding_exchange_id | bigint | Yes | Foreign key to `funding_exchange` |
| created_at | datetime | No | Creation time |
| updated_at | datetime | No | Last update time |

### duration

Duration choices of the form.

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| code | varchar(255) | No | Used by the front end, unique |
| name_fi | varchar(255) | No | Finnish text |
| name_en | varchar(255) | No | English text |
| lowerlimit | bigint | Yes | Lower limit in months |
| upperlimit | bigint | Yes | Upper limit in months |
| createdAt | datetime | No | Creation time |
| updatedAt | datetime | No | Last update time |

### Option tables

Form choices and report statuses. All have the same columns. Their rows come from the seed, not from migrations.

Tables: `collaboration_history`, `collaboration_type`, `consortium_type`, `contract_info`, `dual_use`, `ethics_assessment`, `hh_role`, `liability`, `organization_type`, `personal_information`, `report_status`

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| code | varchar(255) | No | Used by the front end, unique |
| name_fi | varchar(255) | No | Finnish text |
| name_en | varchar(255) | No | English text |
| createdAt | datetime | No | Creation time |
| updatedAt | datetime | No | Last update time |

### Funding option tables

The same columns, but `name_fi` and `name_en` are also unique.

Tables: `funding_exchange`, `funding_history`, `funding_option`, `funding_source`

| Column | Type | Null | Notes |
|---|---|---|---|
| id | bigint | No | Primary key |
| code | varchar(255) | No | Used by the front end, unique |
| name_fi | varchar(255) | No | Finnish text |
| name_en | varchar(255) | No | English text |
| createdAt | datetime | No | Creation time |
| updatedAt | datetime | No | Last update time |
