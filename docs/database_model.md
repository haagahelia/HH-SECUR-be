# Database

Database serves two main functions. First is to provide data needed for risk calculation form and second is to store risk calculation reports including a snapshot of the calculation results.

## How the schema is managed

The models in `src/data/models/` describe the tables for the code. The actual database structure is created and changed by **migrations** in `db/migrations/`, see [migrations.md](migrations.md). `db/baseline.sql` contains the exact SQL of all 24 tables (columns, types, keys and indexes) as they were when migrations were introduced, so it is the quickest place to look up real column names. Tables and columns added after that (`report_status` and `report.report_status_id`, see `db/migrations/*-add-report-status.js`; `report.main_organization_id`, see `db/migrations/*-add-report-main-organization.js`) are in their own migrations. Note that the timestamp columns are not named consistently: most tables use `createdAt` / `updatedAt`, and `funding`, `report`, `report_snapshot` and `user` use `created_at` / `updated_at`.

A change to a table is always a change to the model **and** a new migration, in the same pull request. Update this file when tables are added or removed.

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

![HH-SECUR-i relational model](files/HH-SECUR-i_relational_model.png)

## Expanded table description

|	Table						|	Description		|				|												|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	Column						|	Data type		|	Null values	|	Additional information						|

|	report						|	Risk report with relations to form choices	|	|								|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id							|	Integer	|	Not null	|	Primary Key											|
|	collaboration_history_id	|	Integer	|	Null		|	Foreign key											|
|	consortium_id				|	Integer	|	Null		|	Foreign key											|
|	user_id						|	Integer	|	Null		|	Foreign key											|
|	hhrole_id					|	Integer	|	Null		|	Foreign key											|
|	funding_id					|	Integer	|	Null		|	Foreign key											|
|	duration_id					|	Integer	|	Null		|	Foreign key											|
|	ethics_assessment_id		|	Integer	|	Null		|	Foreign key											|
|	dual_use_id					|	Integer	|	Null		|	Foreign key											|
|	personaldata_id				|	Integer	|	Null		|	Foreign key											|
|	contract_info_id			|	Integer	|	Null		|	Foreign key											|
|	country_id					|	Integer	|	Null		|	Foreign key											|
|	liability_id				|	Integer	|	Null		|	Foreign key											|
|	status_id					|	Integer	|	Null		|	Foreign key											|
|	main_organization_id		|	Integer	|	Null		|	Foreign key											|
|	name						|	String	|	Not Null	|	Projects name										|
|	created_at					|	Date	|	Not null	|	Creation timestamp									|
|	updated_at					|	Date	|	Not null	|	Update timestamp									|


|	report_snapshot				|	Snapshot of report status.	|	|									|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key																	|
|	report_id	|	Integer	|	Not null	|	Foreign key															|
|	name	|	String	|	Not null	|	Report's name														|
|	owner_username	|	String	|	Not null	|	Username of report owner.								|
|	creator_username	|	String	|	Not null	|	Username of report creator.							|
|	organization_name	|	String	|	Not null	|	Name of main partnership organization.									|
|	additional_information	|	String	|	Not null	|	Additional information about the project.								|
|	collaboration	|	Number	|	Not null	|	Overall risk rating of collaboration.								|
|	country_overall	|	Number	|	Not null	|	Overall risk rating of destination country.										|
|	country_corruption	|	Number	|	Not null	|	Corruption risk rating for country.								|
|	country_security	|	Number	|	Not null	|	Security risk rating for country.								|
|	country_academic_freedom	|	Number	|	Not null	|	Academic freedom risk rating for country.			|
|	country_political_stability	|	Number	|	Not null	|	Political stability risk rating for country.				|
|	country_development	|	Number	|	Not null	|	Development risk rating for country.						|
|	country_gdpr	|	Number	|	Not null	|	GDPR compliancy risk rating for country.											|
|	country_sanctions	|	Number	|	Not null	|	EU sanctions risk rating for country.								|
|	country_rule_of_law	|	Number	|	Not null	|	Rule-of-law risk rating for country.					|
|	financial_overall	|	Number	|	Not null	|	Overall financial risk rating.						|
|	financial_exchange	|	Number	|	Not null	|	Financial risk rating for currency exchange.			|
|	financial_scope	|	Number	|	Not null	|	Financial risk for scope of own liability.			|
|	dual_use	|	Number	|	Not null	|	Risk rating for potential military use of information or material.					|
|	ethics	|	Number	|	Not null	|	Risk of ethical violations.										|
|	created_at	|	Date	|	Not null	|	Creation timestamp														|
|	updated_at	|	Date	|	Not null	|	Update timestamp												|

|	funding	|	Funding for a specific project.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key																|
|	funding_option_id	|	Integer	|	Not null	|	Foreign key												|
|	funding_source_id	|	Integer	|	Not null	|	Foreign key												|
|	funding_exchange_id	|	Integer	|	Not null	|	Foreign key												|
|	created_at	|	Date	|	Not null	|	Creation timestamp														|
|	updated_at	|	Date	|	Not null	|	Update timestamp												|

|	funding_exchange	|	Currency used for funding.	|	|													|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key																|
|	code	|	String	|	Not null	|	Code identifier used by front-end.										|
|	name_fi	|	String	|	Not null	|	Finnish localization.											|
|	name_en	|	String	|	Not null	|	English localization.											|

|	funding_source	|	Source of outside funding.	|	|														|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.										|
|	name_fi	|	String	|	Not null	|	Finnish localization.											|
|	name_en	|	String	|	Not null	|	English localization.											|

|	funding_option	|	Options related to outside funding.	|	|									|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.										|
|	name_fi	|	String	|	Not null	|	Finnish localization.											|
|	name_en	|	String	|	Not null	|	English localization.											|

|	funding_history	|	History with outside funding source.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	liability	|	Own financial liability.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	user	|	User of the system.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	email	|	String	|	Not null	|	Email address of user.	|
|	password_hash	|	String	|	Not null	|	User's hashed password.	|
|	role	|	String	|	Not null	|	User's role in system.	|
|	created_at	|	Date	|	Not null	|	Creation timestamp														|
|	updated_at	|	Date	|	Not null	|	Update timestamp												|

|	hh_role	|	Haaga-Helia's role in the collaboration	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	duration	|	Duration of the collaboration.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|
|	lower_limit	|	Number	|	Null	|	Keston alaraja kuukausissa.	|
|	upper_limit	|	Number	|	Null	|	Keston yläraja kuukausissa.	|

|	contract_info	|	Status of written contract.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	report_collaboration_type	|	Intermediate table for many-to-many relations between report and collaboration_type|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	report_id	|	Integer	|	Not null	|	Foreign key	|
|	collaboration_type_id	|	Integer	|	Not null	|	Foreign key	|

|	collaboration_type	|	Types of collaboration	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	collaboration_history	|	History of collaboration.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	ethics_assessment	|	Assessment of potential for ethics violiations in collaboration.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	dual_use	|	Assessment of potential for military of knowledge or material	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	personal_information	|	Transfer of personal information to collaborating countries.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	consortium	|	Consortium for a specific project.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	consortium_type_id	|	Integer	|	Not null	|	Foreign key	|

|	consortium_type	|	Consortium type regarding number of partisipants.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	Code identifier used by front-end.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|

|	consortium_organization	|	Intermediate table for many-to-many relations between consortium and organization	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	consortium_id	|	Integer	|	Not null	|	Foreign key	|
|	organization_id	|	Integer	|	Not null	|	Foreign key	|

|	organization	|	Partnership organization.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	country_id	|	Integer	|	Null	|	Foreign key 	|
|	code	|	String	|	Null	|	Yksilöivä koodi organisaatiolle.	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|
|	country_code	|	String	|	Not null	|	Organisaation maan koodi.	|
|	added_manually	|	Totuusarvo	|	Not null	|	Onko organisaatio lisätty manuaalisesti.	|

|	country	|	Destination country and its risk ratings.	|	|																	|
| ------------------------------|-------------------|---------------|---------------------------------------------- |
|	id	|	Integer	|	Not null	|	Primary Key	|
|	code	|	String	|	Not null	|	3 letter country code	|
|	name_fi	|	String	|	Not null	|	Finnish localization.	|
|	name_en	|	String	|	Not null	|	English localization.	|
|	data_year	|	Integer	|	Not null	|	Year for source data.	|
|	corruption	|	Number	|	Not null	|	Corruption risk indicator	|
|	security	|	Number	|	Not null	|	Security risk indicator	|
|	political_stability	|	Number	|	Not null	|	Political stability risk indicator.	|
|	academic_freedom	|	Number	|	Not null	|	Academic freedom risk indicator.	|
|	development	|	Number	|	Not null	|	Development risk indicator.	|
|	gdpr	|	Number	|	Not null	|	GDPR complient data handling risk indicator.	|
|	sanctions	|	Number	|	Not null	|	EU sanctions risk indicator.	|
|	rule_of_law	|	Number	|	Not null	|	Rule-of-law risk indicator. |
