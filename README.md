# HH-SECUR-be
Backend and Database for HH-SECUR-i

## Endpoints

<details>

<summary>

**/status** - GET: Server status check

</summary>

Responds `{ok: true}` if server is running. Doesn't require successful database connection.

</details>

<details>

<summary>

**/login** - POST: Login endpoint with username and password payload

</summary>

Request body format:

```
{
    "username": "user",
    "password": "password"
}

```

Credentials for premade users are defined via env variables. 

</details>

<details>

<summary>

**/users** - GET: List of users with password hash omitted

</summary>

Requires: 

    - Authentication

Response format:

```
{
    "users": [
        {
            "id": 1,
            "username": "User",
            "email": "user@testing.com",
            "role": "user",
            "created_at": "2026-11-03T11:41:13.000Z",
            "updated_at": "2026-11-03T11:41:13.000Z"
        },
        {
            "id": 2,
            "username": "Admin",
            "email": "admin@testing.com",
            "role": "admin",
            "created_at": "2026-11-03T11:41:13.000Z",
            "updated_at": "2026-11-03T11:41:13.000Z"
        },
        ...
    ]
}
```

</details>

<details>

<summary>

**/users/{id}** - GET: User by the specific id with password hash omitted

</summary>


Requires:

    - Authentication

Response format:

```
{
    "user": {
        "id": 1,
        "username": "User",
        "email": "user@testing.com",
        "role": "user",
        "created_at": "2026-11-03T11:41:13.000Z",
        "updated_at": "2026-11-03T11:41:13.000Z"
    }
}
```
    
</details>

<details>

<summary>

**/users** - POST: Post a new user with user data in the request body

</summary>


Requires:

    - Authentication, admin

Request body:

```
{
    "username": "Username",
    "email": "valid@emailformat.com",
    "password": "password",
    "role": "user"
}
```

Requires:

    - Authentication, admin

    - Not empty / null: username, email, password, role

    - Unique: username, email

    - Valid format: email

Response format:

```
{
    "user": {
        "id": 8,
        "username": "Username",
        "email": "valid@emailformat.com",
        "role": "user",
        "updated_at": "2026-11-03T11:43:30.381Z",
        "created_at": "2026-11-03T11:43:30.381Z"
    }
}
```
    
</details>

<details>

<summary>

**/users/{id}** - PATCH: Update user values with omitted fields retaining old values

</summary>


Requires:

    - Authentication, admin

Request body (attributes can be omitted, only included ones will be updated):

```
{
    "username": "Newname",
    "email": "validnew@emailformat.com",
    "password": "pass",
    "role": "admin"
}
```

Requires:

    - Authentication, admin
    
    - Same unique rules as posting user

Response format:

```
{
    "message": "User with id 1 has been updated",
    "user": {
        "id": 1,
        "username": "Newname",
        "email": "validnew@emailformat.com",
        "role": "admin",
        "created_at": "2026-11-03T11:41:13.000Z",
        "updated_at": "2026-11-03T11:48:04.198Z"
    }
}
```

</details>

<details>

<summary>

**/users/{id}** - DELETE: Delete user by id

</summary>

Requires:

    - Authentication, admin

Response format:

```
{
    "message": "User with id 3 has been deleted"
}
```

</details>

<details>

<summary>

**/countries** - GET: All countries in the database and their risk values

</summary>

Requires:

    - Authentication

Response format:

```

{
    "countries": [
        {
            "id": 1,
            "code": "AFG",
            "fi": "Afganistan",
            "en": "Afghanistan",
            "dataYear": 2025,
            "corruption": 13.68,
            "security": 3,
            "academicFreedom": 0.086,
            "politicalStability": 1.42,
            "development": 181,
            "gdpr": 3,
            "sanctions": 3,
            "ruleOfLaw": 0.30764429
        },
        {
            "id": 2,
            "code": "ALB",
            "fi": "Albania",
            "en": "Albania",
            "dataYear": 2025,
            "corruption": 43.4,
            "security": 1,
            "academicFreedom": 0.76,
            "politicalStability": 51.66,
            "development": 71,
            "gdpr": 3,
            "sanctions": 1,
            "ruleOfLaw": 0.48877582
        },
        {
            "id": 3,
            "code": "DZA",
            "fi": "Algeria",
            "en": "Algeria",
            "dataYear": 2025,
            "corruption": 30.19,
            "security": 2,
            "academicFreedom": 0.206,
            "politicalStability": 23.22,
            "development": 96,
            "gdpr": 3,
            "sanctions": 1,
            "ruleOfLaw": 0.48857478
        },
        ...

    ]
}

```

</details>

<details>

<summary>

**/countries** - POST: Post a new Country

</summary>
    
Requires:

    - Authentication, admin

Request body:

```
{
    "code": "ESM",
    "en": "Example Country",
    "fi": "Esimerkkimaa",
    "datayear": 2026,
    "corruption": 13.68,
    "security": 3,
    "academicfreedom": 0.086,
    "politicalstability": 1.42,
    "development": 181,
    "gdpr": 3,
    "sanctions": 3,
    "ruleoflaw": 0.30764429
}

```

Valid values #description after

```
code: Any text #Has to be Unique
fi: Any text #Has to be unique
en: Any text #Has to be unique
datayear: number
corruption: number
security: number
academicfreedom: number
politicalstability: number
development: number
gdpr: number
sanctions: number
ruleoflaw: number
```
</details>

<details>

<summary>

**/countries/{id}** - PATCH: Update values for a specific country

</summary>
    
Requires:

    - Authentication, admin

Request body:

    - Same as POST Country but fields can be omitted

    - Fields omitted retain old values

</details>

<details>

<summary>

**/countries/{id}** - DELETE: Delete a Country by the specific id

</summary>

Requires:

    - Authentication, admin

    - Countries in reports cannot be deleted

</details>

<details>

<summary>

**/organizations** - GET: List of partner organizations

</summary>

Returns list of organizations (id, name:(fi, en), country id)

Requires:

    - Authentication

Response format:

```
{
    "organizations": [
        {
            "id": "organization-id",
            "name": {
                "fi": "Name in Finnish",
                "en": "Name in English"
            },
            "countryId": "XXX",
            "manuallyAdded": false
        },
        {
            "id": null,
            "name": {
                "fi": "Other valinnalla lisätty organisaatio",
                "en": "Organization added when selecting other"
            },
            "countryId": "XXX",
            "manuallyAdded": true
        }
    ]
}
```

</details>

<details>

<summary>

**/organizations** - POST: Post a new partnership organization

</summary>

Requires:

    - Authentication, admin

Request body:

```
{
    "code": "qwerty123",
    "fi": "testi organisaatio",
    "en": "test organization",
    "countrycode": "SWE",
    "addedmanually": true
}

```

Optional fields:

    - code: can be left out, has to be unique if included

Valid values #description after

```
code: Any text #Unique code for partnerhip organization, can be null, needs to be unique if added, and should be null until there's a need to add it (codes for the organizations list are from the WHED source and were left in the data in case a need for human readable codes arises)
fi: Any text #Finnish name of the partnership organization if localized and if not, just the same value as en
en: Any text #English name of the partnership organization if localized and if not, just the same value as fi
countrycode: Any text #3 letter code for a valid country. If the Country doesn't exist but needs to, post that Country first.
```
Combinations of (countrycode + fi) and (countrycode + en) have to be unique, meaning no organizations with the same name are allowed in the same Country.

</details>

<details>

<summary>

**/organizations/{id}** - PATCH: Update values for a specific organization


</summary>

Requires:

    - Authentication, admin

    - Same format as POST organization but fields can be omitted

    - Omitted fields will retain old values

</details>

<details>

<summary>

**/organizations/{id}** - DELETE: Delete an Organization by the specific id


</summary>

Requires:

    - Authentication, Admin

    - Organizations in consortiums cannot be deleted

</details>

<details>

<summary>

**/calculaterisk** - POST: Risk calculation endpoint

</summary>

Requires:

    - Authentication

Request body:

```
{
    "name": "Esimerkkiprojekti",
    "ownerusername": "User",
    "creatorusername": "Admin",
    "country": "CHN",
    "organization": [1, 2, 3],
    "hhrole": "option1",
    "consortium": "option1",
    "organizationtype": "option1",
    "history": "option1",
    "contract": "option1",
    "collaborationtype": ["option1", "option2"],
    "funding": "option1",
    "exchange": "option1",
    "fundinghistory": "option1",
    "fundingsource": "option1",
    "liability": "option1",
    "personalinformation": "option1",
    "dualuse": "option1",
    "ethics": "option1",
    "duration": "option1",
    "mainorganization": 123 | {"name": "Custom main organization", "countrycode": "SWE"},
    "organizationname": "Old way to name other option in organization, use neworganization instead",
    "organizationtypeother": "specify organization",
    "collaborationtypeother": "specify collaboration type",
    "additionalinformation": "additional description",
    "neworganization": [{"name": "Name of new organization", "countrycode": "Countrycode of new organization"}]
}

```

Optional fields: 

    - organizationother - Description for other option in organization

    - collaborationtypeother - Description for other option in collaboration type

    - additionalinformation - Additional information about project

    - organization, neworganization - Only one if these is required

    - mainorganization - Primary partnership organization for the project

Conditionally required fields

Funding: "option1":

    - exchange

    - fundinghistory

    - fundingsource

Response will always contain these but left empty if missing from request or condition to include them is not triggered.

Valid values #descriptions after:

```
name: project name field content,
ownerusername: valid username of project owner,
creatorusername: valid username of current user,
country: 3 letter country code
organization: Array of organization number ids or a single organization id number #If bilateral consortium is selected, numbers after the first one will be ignored
hhrole: option1 | option2 | option3 # Collaboration coordinator | Partner  Other
consortium: option1 | option2 # Bilateral | Multilateral
history: option1 | option2 # Yes | No
organizationtype: option1 | option2 | option3 | option4 | option5 # University | Other Research Institute | Company | Non-Governmental Organization | Other
contract: option1 | option2 # Yes | No
collaborationtype: [ option1 | option2 | option3 | option4 | option5 | option6 | option7 ] # Research Collaboration | Education/Teaching Collaboration | Export of Education | International Student Mobility | International Staff Mobility | Joint Degree 
funding: option1 | option2 # Yes | No
exchange: option1 | option2 | option3 # In euros | Partially in euros | In currency other than euros
fundinghistory: option1 | option2 #Yes | No
fundingsource: option1 | option2 | option3 | option4 | option5 | option6 | option7 | option 8 # Finnish public sector entity | Finnish foundation or equivalent | Finnish corpororation | Finnish source other than the above | Foreign public sector entity | Foreign foundation or equivalent | Foreign corporation | Foreign entity other than the above
liability: option1 | option2 | option3  # 0-20.000 | 20.000 | Over 50.000
personalinformation: option1 | option2 | option3 # Yes | No | Unkown
dualuse: option1 | option2 | option3 # Yes | No | Unkown
ethics: option1 | option2 | option3 | option4 | option5 # Absolutely not | Most likely not | Possibly | Very likely | Definitely
duration: option1 | option2 | option3 # 0-24 months | 24-60 months | Over 60 Months
organizationname: any text #Use neworganization instead if adding new organizations with the request, this will be removed once front-end has been updated to use it
organizationtypeother: any text #Type of organization if other is chosen for organization type selection
collaborationother: any text #Type of collaboration of other is chosen for collaboration type
additionalinformation: any text #Additional information about the project
neworganization: [{"name": text, "countrycode": text}] #Array of new organizations
mainorganization: number | {"name": text, "countrycode": text} #Primary partnerhsip organization in the project, both numbers for id or JSON for organizations to found are handled
```

Responses:

    - Success: 200 - Risk report with 0 - 3 range for risk factors

        - 0 for a risk factor means calculation failed likely due to invalid value in the request body

    - Failures: 401 - Auth failure, 422 - Missing fields from request body, missing fields listed

Response body:

```
{
    "report": {
        "name": "Sample report2",
        "ownername": "User",
        "creatorname": "User",
        "collaboration": {
            "title": {
                "fi": "Yhteistyön kokonaisriskiarvio",
                "en": "Overall Collaboration Risk Level"
            },
            "risk": 2,
            "description": {
                "fi": "Yhteistyön kokonaisriskitaso on kohonnut. Kiinnitä erityistä huomiota kohonneisiin riskeihin ja mieti niiden hallintaa. Toteuta tarvittaessa yksityiskohtaisempi riskiarvio.",
                "en": "The overall collaboration risk level has increased. Pay special attention to the elevated risks and consider how to manage them. If necessary, conduct a more detailed risk assessment."
            }
        },
        "country": {
            "overall": {
                "title": {
                    "fi": "Maan riskitaso",
                    "en": "Country Risk Level"
                },
                "risk": 1,
                "description": {
                    "fi": "Maan yhteenlaskettu kokonaisriskitaso on matala.",
                    "en": "The overall risk rating for the selected country is low."
                }
            },
            "corruption": {
                "title": {
                    "fi": "Korruptio",
                    "en": "Corruption"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanin sijaintimaassa korruptio ei ole merkittävä riski.",
                    "en": "Risk for corruption in the collaborator's country of residence is not meaningful."
                }
            },
            "security": {
                "title": {
                    "fi": "Turvallisuustaso",
                    "en": "Security Level"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyömaahan matkustamiseen ei liity rajoituksia. Varmistu halutessasi tarkemmin tilanteesta ulkoministeriön matkustustiedotteista.",
                    "en": "There are not restrictions for travel to the collaborating country. You may use the ministry of foreign affairs travel notices to reassess the status."
                }
            },
            "academicfreedom": {
                "title": {
                    "fi": "Akateeminen vapaus",
                    "en": "Academic Freedom"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, jossa akateeminen vapaus on hyvällä tasolla.",
                    "en": "Your collaboration partner is located in a country, where academic freedom is at a good level."
                }
            },
            "politicalstability": {
                "title": {
                    "fi": "Poliittinen vakaus",
                    "en": "Political Stability"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee poliittisesti vakaassa maassa.",
                    "en": "Your collaboration partner is located in a politically stable country."
                }
            },
            "development": {
                "title": {
                    "fi": "Maan kehittyineisyys",
                    "en": "Country Development Level"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee kehittyneessä maassa.",
                    "en": "Your partner is located in a developed country."
                }
            },
            "gdpr": {
                "title": {
                    "fi": "GDPR",
                    "en": "GDPR"
                },
                "risk": 1,
                "description": {
                    "fi": "Antamisesi tietojen perusteella yhteistyöhön ei kohdistu  tietousuojamielessä erityisiä vaatimuksia mutta varmistu, että  henkilötietoja ei yhteistyössä tarvitse luovuttaa.",
                    "en": "Based on the information you have provided, GDPR is not applicable, but please double check, if this really is the case."
                }
            },
            "sanctions": {
                "title": {
                    "fi": "Pakotteet",
                    "en": "Sanctions"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, johon ei kohdistu YK- tai  EU-pakotteita. Pakotteilla ei siis ole vaikutusta yhteistyöhankkeeseesi.",
                    "en": "Your collaboration partner is located in a country, which is no sanctioned by UN or EU. Sanctions have no effect on your collaboration."
                }
            },
            "ruleoflaw": {
                "title": {
                    "fi": "Oikeusvalitio",
                    "en": "Rule of Law"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, joka on oikeusvaltio, mikä  tarkoittaa muun muassa, että sopimuksiin liittyvä oikeussuoja on  lähtökohtaisesti vahva. Tämä on kuitenkin vain perusta ja  yhteistyösopimus on joka tapauksessa syytä laatia huolella.",
                    "en": "Your collaboration partner is located in a country, where rule of law is prevalent and agreements are normally followed and respected. As this is merely the point of departure, it is still necessary to draw up an agreement with appropriate care."
                }
            }
        },
        "organization": {
            "title": {
                "fi": "Organisaation riskitaso",
                "en": "Organization Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Yhteistyöyliopisto on listattu World Higher Education -tietokannassa. Tämä tarkoittaa, että yliopisto kuuluu varmuudella sijaintimaansa viralliseen koulutusjärjestelmään. Tämä on minimtaso, eikä välttämättä ole tae sen laadusta.",
                "en": "The partner university is listed in the World Higher Education database. This means that the university is officially part of its country’s education system. This represents a minimum standard and does not necessarily guarantee the quality of the institution."
            }
        },
        "financial": {
            "overall": {
                "title": {
                    "fi": "Taloudellinen kokonaisriskitaso",
                    "en": "Overall Financial Risk Level"
                },
                "risk": 0,
                "description": {
                    "fi": "Virheellinen tai puuttuva riskiluokitus",
                    "en": "Invalid or missing risk level"
                }
            },
            "exchange": {
                "title": {
                    "fi": "Valuuttakurssiriski",
                    "en": "Exchange Rate"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyösi talous on sidottu Euroon, mikä on hyvä tapa välttää valuuttakurssiriskejä.",
                    "en": "Your collaboration is based on funding in Euro, which is a good away of avoiding currency risks."
                }
            },
            "scope": {
                "title": {
                    "fi": "Taloudellinen laajuus",
                    "en": "Fincancial scope"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyön taloudellinen laajuus ei ole merkittävä, eikä muodosta merkittävää riskiä. Varmista tarvittaessa ykskkösi talouden lähipalveluilta, että hankkeen budjetti on asianmukainen.",
                    "en": "The financial scope of the collaboration is not significant, and does not pose a substantial risk. Consult your unit's financial experts to make sure that the project budget is appropriate."
                }
            }
        },
        "dualuse": {
            "title": {
                "fi": "Kaksikäyttötuotteiden riskitaso",
                "en": "Dual-Use Products Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Antamiesi tietojen perusteella yhteistyö ei sisällä kaksoiskäyttöriskejä. Jos tästä kuitenkin on jotain epävarmuutta, tutustu yliopiston ohjeisiin.",
                "en": "Based on your response, this collaboration does not pose Dual Use risks. "
            }
        },
        "ethics": {
            "title": {
                "fi": "Eettinen riskitaso",
                "en": "Ethical Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Ilmoituksesi perusteella yhteistyössä ei ole erityisiä eettisiä haasteita.",
                "en": "Based on your response, this collaboration does not pose ethical challenges."
            }
        },
        "organizationname": "Add name here if other is selected for organization",
        "organizationtypeother": "This message is added to response if option5 is selected for organizationtype",
        "collaborationtypeother": "",
        "additionalinformation": "Additional information about project"
    },
    "choices": {
        "country": "SWE",
        "organization": [
            280
        ],
        "organizationtype": "option5",
        "hhrole": "option1",
        "collaborationtype": [
            "option1",
            "option2"
        ],
        "history": "option2",
        "contract": "option2",
        "funding": "option1",
        "liability": "option1",
        "exchange": "option1",
        "personalinformation": "option1",
        "dualuse": "option1",
        "ethics": "option1",
        "duration": "option1",
        "organizationtypeother": "This message is added to response if option5 is selected for organizationtype",
        "collaborationtypeother": "This message is added to response if option7 is included in collaboration types",
        "additionalinformation": "Additional information about project",
        "name": "Sample report2",
        "fundinghistory": "option2",
        "fundingsource": "option1",
        "consortium": "option2",
        "organizationname": "Add name here if other is selected for organization",
        "ownerusername": "User",
        "creatorusername": "User",
        "neworganization": [
            {
                "name": "Custom organization",
                "countrycode": "SWE"
            }
        ],
        "mainorganizaiton": 123 | {"name": "Custom main organization", "countrycode": "SWE"}
    }
}

```

</details>

<details>

<summary>

**/reports** - GET: fetch all reports

</summary>

Fetches all reports with `id`, `name`, `risk`, `ownername`, `creatorname`, `country: {code, fi, en}`,`organizations: [{id, fi, en, countrycode}]`, `created_at` and `updated_at` included.

Requires:

    - Authentication

Example response:

```

[
    {
        "id": 1,
        "name": "Sample report",
        "risk": 1,
        "ownwername": "User",
        "creatorname": "User",
        "country": {
            "code": "SWE",
            "fi": "Ruotsi",
            "en": "Sweden"
        },
        "organizations": [
            {
                "id": 281,
                "fi": "Chalmers University of Technology",
                "en": "Chalmers University of Technology",
                "country_code": "SWE"
            }
        ],
        "created_at": "2026-10-18T11:30:11.000Z",
        "updated_at": "2026-10-18T11:30:11.000Z"
    },
    {
        "id": 2,
        "name": "Sample report 2",
        "risk": 1,
        "ownwername": "User",
        "creatorname": "User",
        "country": {
            "code": "SWE",
            "fi": "Ruotsi",
            "en": "Sweden"
        },
        "organizations": [
            {
                "id": 282,
                "fi": "Jönköping University",
                "en": "Jönköping University",
                "country_code": "SWE"
            }
        ],
        "created_at": "2026-10-18T11:30:16.000Z",
        "updated_at": "2026-10-18T11:30:16.000Z"
    }
]

```

</details>

<details>

<summary>

**/reports** - POST: Save reports to database

</summary>

Saves report to database and returns that report and its relations.

Requires:

    - Authentication

Request body:

Same as **/calculaterisk**. RepoortStatus is set to "option1" - Suunniteltu/Planned by default and can be updated at **/reports/{id}/status** endpoint. See endpoint documentation for specifics.

Elements:

    - "reportDeails": {} - representation of report data in the database

    - "report": {} - risk report in readable form including localizations

    - "choices": {} - list of choices for form page options

Report and choices content can be used fill results and form pages.

Example response:

```
{
    "message": "Report by the id of 58 has been saved.",
    "reportDetails": {
        "id": 58,
        "name": "A sample report",
        "collaborationHistoryId": 1,
        "consortiumId": 58,
        "contractInfoId": 1,
        "countryId": 152,
        "dualUseId": 1,
        "durationId": 1,
        "ethicsAssessmentId": 1,
        "hhroleId": 1,
        "liabilityId": 1,
        "fundingId": 58,
        "organizationTypeId": 5,
        "personalInformationId": 1,
        "userId": 1,
        "reportStatusId": 1,
        "mainOrganizationId": 382,
        "created_at": "2026-12-08T17:22:38.000Z",
        "updated_at": "2026-12-08T17:22:38.000Z",
        "reportStatus": {
            "id": 1,
            "code": "option1",
            "fi": "Suunniteltu",
            "en": "Planned",
            "createdAt": "2026-12-08T15:33:28.000Z",
            "updatedAt": "2026-12-08T15:33:28.000Z"
        },
        "reportSnapshots": [
            {
                "id": 36,
                "reportId": 58,
                "name": "A sample report",
                "ownerUsername": "User",
                "creatorUsername": "User",
                "organizationName": "",
                "additionalInformation": "Additional information about project",
                "organizationOther": "This message is added to response if option5 is selected for organizationtype",
                "collaborationOther": "",
                "collaboration": 3,
                "countryOverall": 2,
                "countryCorruption": 3,
                "countrySecurity": 2,
                "countryAcademicFreedom": 1,
                "countryPoliticalStability": 3,
                "countryDevelopment": 3,
                "countryGdpr": 3,
                "countrySanctions": 1,
                "countryRuleOfLaw": 3,
                "organization": 3,
                "financialOverall": 0,
                "financialExchange": 1,
                "financialScope": 1,
                "dualUse": 1,
                "ethics": 1,
                "created_at": "2026-12-08T17:22:38.000Z",
                "updated_at": "2026-12-08T17:22:38.000Z"
            }
        ],
        "collaborationHistory": {
            "id": 1,
            "code": "option1",
            "fi": "Kyllä",
            "en": "Yes",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "collaborationTypes": [
            {
                "id": 1,
                "code": "option1",
                "fi": "TKI-yhteistyö",
                "en": "Research Collaboration",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z",
                "ReportCollaborationType": {
                    "id": 78,
                    "reportId": 58,
                    "collaborationTypeId": 1,
                    "createdAt": "2026-12-08T17:22:38.000Z",
                    "updatedAt": "2026-12-08T17:22:38.000Z"
                }
            },
            {
                "id": 2,
                "code": "option2",
                "fi": "Koulutus/opetusyhteistyö",
                "en": "Education/Teaching Collaboration",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z",
                "ReportCollaborationType": {
                    "id": 79,
                    "reportId": 58,
                    "collaborationTypeId": 2,
                    "createdAt": "2026-12-08T17:22:38.000Z",
                    "updatedAt": "2026-12-08T17:22:38.000Z"
                }
            }
        ],
        "mainOrganization": {
            "id": 382,
            "countryId": 32,
            "code": null,
            "fi": "Custom main organization",
            "en": "Custom main organization",
            "country_code": "CHN",
            "added_manually": true,
            "createdAt": "2026-12-08T17:22:38.000Z",
            "updatedAt": "2026-12-08T17:22:38.000Z"
        },
        "consortium": {
            "id": 58,
            "consortiumTypeId": 2,
            "createdAt": "2026-12-08T17:22:38.000Z",
            "updatedAt": "2026-12-08T17:22:38.000Z",
            "consortiumType": {
                "id": 2,
                "code": "option2",
                "fi": "Monenkeskeinen",
                "en": "Multilateral",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            },
            "organizations": [
                {
                    "id": 123,
                    "countryId": 65,
                    "code": "IAU-017374",
                    "fi": "Christian University of Honduras",
                    "en": "Christian University of Honduras",
                    "country_code": "HND",
                    "added_manually": false,
                    "createdAt": "2026-12-08T15:33:31.000Z",
                    "updatedAt": "2026-12-08T15:33:31.000Z",
                    "ConsortiumOrganization": {
                        "id": 189,
                        "consortiumId": 58,
                        "organizationId": 123,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                },
                {
                    "id": 221,
                    "countryId": 116,
                    "code": "IAU-019885",
                    "fi": "Norwegian University of Life Sciences",
                    "en": "Norwegian University of Life Sciences",
                    "country_code": "NOR",
                    "added_manually": false,
                    "createdAt": "2026-12-08T15:33:32.000Z",
                    "updatedAt": "2026-12-08T15:33:32.000Z",
                    "ConsortiumOrganization": {
                        "id": 190,
                        "consortiumId": 58,
                        "organizationId": 221,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                },
                {
                    "id": 232,
                    "countryId": 121,
                    "code": "IAU-017376",
                    "fi": "Christian University of Panama",
                    "en": "Christian University of Panama",
                    "country_code": "PAN",
                    "added_manually": false,
                    "createdAt": "2026-12-08T15:33:32.000Z",
                    "updatedAt": "2026-12-08T15:33:32.000Z",
                    "ConsortiumOrganization": {
                        "id": 191,
                        "consortiumId": 58,
                        "organizationId": 232,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                },
                {
                    "id": 381,
                    "countryId": 152,
                    "code": null,
                    "fi": "Custom organization A",
                    "en": "Custom organization A",
                    "country_code": "SWE",
                    "added_manually": true,
                    "createdAt": "2026-12-08T17:22:38.000Z",
                    "updatedAt": "2026-12-08T17:22:38.000Z",
                    "ConsortiumOrganization": {
                        "id": 192,
                        "consortiumId": 58,
                        "organizationId": 381,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                },
                {
                    "id": 382,
                    "countryId": 32,
                    "code": null,
                    "fi": "Custom main organization",
                    "en": "Custom main organization",
                    "country_code": "CHN",
                    "added_manually": true,
                    "createdAt": "2026-12-08T17:22:38.000Z",
                    "updatedAt": "2026-12-08T17:22:38.000Z",
                    "ConsortiumOrganization": {
                        "id": 193,
                        "consortiumId": 58,
                        "organizationId": 382,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                }
            ]
        },
        "contractInfo": {
            "id": 1,
            "code": "option1",
            "fi": "Kyllä",
            "en": "Yes",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "country": {
            "id": 152,
            "code": "SWE",
            "fi": "Ruotsi",
            "en": "Sweden",
            "dataYear": 2025,
            "corruption": 97.64,
            "security": 1,
            "politicalStability": 73.46,
            "academicFreedom": 0.934,
            "development": 5,
            "gdpr": 1,
            "sanctions": 1,
            "ruleOfLaw": 0.85227449,
            "createdAt": "2026-12-08T15:33:29.000Z",
            "updatedAt": "2026-12-08T15:33:29.000Z"
        },
        "ethicsAssessment": {
            "id": 1,
            "code": "option1",
            "fi": "Ei missään tapauksessa",
            "en": "Absolutely not",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "dualUse": {
            "id": 1,
            "code": "option1",
            "fi": "Kyllä",
            "en": "Yes",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "duration": {
            "id": 1,
            "code": "option1",
            "fi": "0-24 kk",
            "en": "0-24 months",
            "lowerlimit": 0,
            "upperlimit": 24,
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "hhrole": {
            "id": 1,
            "code": "option1",
            "fi": "Yhteistyön koordinaattori",
            "en": "Collaboration Coordinator",
            "createdAt": "2026-12-08T15:33:28.000Z",
            "updatedAt": "2026-12-08T15:33:28.000Z"
        },
        "liability": {
            "id": 1,
            "code": "option1",
            "fi": "0-20.000",
            "en": "0-20.000",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "funding": {
            "id": 58,
            "fundingOptionId": 1,
            "fundingSourceId": 1,
            "fundingHistoryId": 2,
            "fundingExchangeId": 1,
            "created_at": "2026-12-08T17:22:38.000Z",
            "updated_at": "2026-12-08T17:22:38.000Z",
            "fundingOption": {
                "id": 1,
                "code": "option1",
                "fi": "Kyllä",
                "en": "Yes",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            },
            "fundingSource": {
                "id": 1,
                "code": "option1",
                "fi": "Suomalainen julkisen sektorin toimija",
                "en": "Finnish public sector entity",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            },
            "fundingHistory": {
                "id": 2,
                "code": "option2",
                "fi": "Ei",
                "en": "No",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            },
            "fundingExchange": {
                "id": 1,
                "code": "option1",
                "fi": "Euromääräinen",
                "en": "In euros",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            }
        },
        "organizationType": {
            "id": 5,
            "code": "option5",
            "fi": "Muu",
            "en": "Other",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "personalInformation": {
            "id": 1,
            "code": "option1",
            "fi": "Kyllä",
            "en": "Yes",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "user": {
            "id": 1,
            "username": "User",
            "email": "user@testing.com",
            "role": "user",
            "created_at": "2026-12-08T15:33:28.000Z",
            "updated_at": "2026-12-08T16:57:58.000Z"
        }
    },
    "report": {
        "name": "A sample report",
        "ownername": "User",
        "creatorname": "User",
        "collaboration": {
            "title": {
                "fi": "Yhteistyön kokonaisriskiarvio",
                "en": "Overall Collaboration Risk Level"
            },
            "risk": 3,
            "description": {
                "fi": "Yhteistyön kokonaisriskitaso on merkittävä. Yksityiskohtaisemman riskiarvion toteuttaminen on suositeltavaa. Ryhdy myös toimenpiteisiin tunnistettujen riskien hallitsemiseksi.",
                "en": "Risk level is high. It is highly recommendable to undertake a more detailed risk assessment, and take action on individual risks indentified here."
            }
        },
        "country": {
            "overall": {
                "title": {
                    "fi": "Maan riskitaso",
                    "en": "Country Risk Level"
                },
                "risk": 2,
                "description": {
                    "fi": "Väliaikainen kuvausteksti tasolle 2",
                    "en": "Placeholder description for rating 2"
                }
            },
            "corruption": {
                "title": {
                    "fi": "Korruptio",
                    "en": "Corruption"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanin sijaintimaassa korruption riski on merkittävä. Ota tämä huomioon yhteistyön suunnittelussa ja toteutuksessa ja varmistu, ettet osallistu korruptioon.",
                    "en": "The risk of corruption in the partner organization’s country is significant. Take this into account when planning and implementing the collaboration, and ensure that you do not engage in any corrupt practices."
                }
            },
            "security": {
                "title": {
                    "fi": "Turvallisuustaso",
                    "en": "Security Level"
                },
                "risk": 2,
                "description": {
                    "fi": "Yhteistyömaahan matkustamiseen liittyy rajoituksia, jotka on syytä ottaa huomioon. Tutki tarkemmat yksityiskohdat ulkoministeriön matkustustiedotteista.",
                    "en": "Travelling to this country may be restricted. Please review details at the Ministry of Foreign Affairs travel advisory, in Finnish only. "
                }
            },
            "academicfreedom": {
                "title": {
                    "fi": "Akateeminen vapaus",
                    "en": "Academic Freedom"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, jossa akateeminen vapaus on hyvällä tasolla.",
                    "en": "Your collaboration partner is located in a country, where academic freedom is at a good level."
                }
            },
            "politicalstability": {
                "title": {
                    "fi": "Poliittinen vakaus",
                    "en": "Political Stability"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee poliittisesti epävakaassa maassa.",
                    "en": "Your partner organization is located in a politically unstable country."
                }
            },
            "development": {
                "title": {
                    "fi": "Maan kehittyineisyys",
                    "en": "Country Development Level"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee vähiten kehittyneessä maassa. Tämä ei itsessään ole välttämättä riski, mutta ota tämä kuitenkin huomioon yhteistyön suunnittelussa ja toteutuksessa",
                    "en": "Your partner is located in a least developed country. In and by itself, this is not a risk, but you should still take this into account in planning and implementing phases."
                }
            },
            "gdpr": {
                "title": {
                    "fi": "GDPR",
                    "en": "GDPR"
                },
                "risk": 3,
                "description": {
                    "fi": "Henkilötietojen luovuttamista koskee EU:n GDPR-sääntely.",
                    "en": "The transfer of personal data is subject to the EU’s GDPR regulations."
                }
            },
            "sanctions": {
                "title": {
                    "fi": "Pakotteet",
                    "en": "Sanctions"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, johon ei kohdistu YK- tai  EU-pakotteita. Pakotteilla ei siis ole vaikutusta yhteistyöhankkeeseesi.",
                    "en": "Your collaboration partner is located in a country, which is no sanctioned by UN or EU. Sanctions have no effect on your collaboration."
                }
            },
            "ruleoflaw": {
                "title": {
                    "fi": "Oikeusvalitio",
                    "en": "Rule of Law"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, jossa oikeusvaltioperiaate on vakavasti vaarantunut. Varmistu siitä, että yhteistyösopimuksen muotoilut oikeuspaikan ja riidanratkaisumekanismien osalta on mietiitty tarkasti ja konsultoi Haaga-Helian asiantuntijajuristeja.",
                    "en": "Your partner organization is located in a country where the rule of law is seriously compromised. Ensure that the collaboration agreement’s provisions regarding jurisdiction and dispute resolution mechanisms are carefully considered, and consult the university’s legal experts."
                }
            }
        },
        "organization": {
            "title": {
                "fi": "Organisaation riskitaso",
                "en": "Organization Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Yhteistyöyliopisto on listattu World Higher Education -tietokannassa. Tämä tarkoittaa, että yliopisto kuuluu varmuudella sijaintimaansa viralliseen koulutusjärjestelmään. Tämä on minimtaso, eikä välttämättä ole tae sen laadusta.",
                "en": "The partner university is listed in the World Higher Education database. This means that the university is officially part of its country’s education system. This represents a minimum standard and does not necessarily guarantee the quality of the institution."
            }
        },
        "financial": {
            "overall": {
                "title": {
                    "fi": "Taloudellinen kokonaisriskitaso",
                    "en": "Overall Financial Risk Level"
                },
                "risk": 0,
                "description": {
                    "fi": "Virheellinen tai puuttuva riskiluokitus",
                    "en": "Invalid or missing risk level"
                }
            },
            "exchange": {
                "title": {
                    "fi": "Valuuttakurssiriski",
                    "en": "Exchange Rate"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyösi talous on sidottu Euroon, mikä on hyvä tapa välttää valuuttakurssiriskejä.",
                    "en": "Your collaboration is based on funding in Euro, which is a good away of avoiding currency risks."
                }
            },
            "scope": {
                "title": {
                    "fi": "Taloudellinen laajuus",
                    "en": "Fincancial scope"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyön taloudellinen laajuus ei ole merkittävä, eikä muodosta merkittävää riskiä. Varmista tarvittaessa ykskkösi talouden lähipalveluilta, että hankkeen budjetti on asianmukainen.",
                    "en": "The financial scope of the collaboration is not significant, and does not pose a substantial risk. Consult your unit's financial experts to make sure that the project budget is appropriate."
                }
            }
        },
        "dualuse": {
            "title": {
                "fi": "Kaksikäyttötuotteiden riskitaso",
                "en": "Dual-Use Products Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Antamiesi tietojen perusteella yhteistyö ei sisällä kaksoiskäyttöriskejä. Jos tästä kuitenkin on jotain epävarmuutta, tutustu yliopiston ohjeisiin.",
                "en": "Based on your response, this collaboration does not pose Dual Use risks. "
            }
        },
        "ethics": {
            "title": {
                "fi": "Eettinen riskitaso",
                "en": "Ethical Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Ilmoituksesi perusteella yhteistyössä ei ole erityisiä eettisiä haasteita.",
                "en": "Based on your response, this collaboration does not pose ethical challenges."
            }
        },
        "organizationtypeother": "This message is added to response if option5 is selected for organizationtype",
        "collaborationtypeother": "",
        "additionalinformation": "Additional information about project"
    },
    "choices": {
        "country": "SWE",
        "reportstatus": "",
        "organization": [
            123,
            221,
            232
        ],
        "organizationtype": "option5",
        "hhrole": "option1",
        "collaborationtype": [
            "option1",
            "option2"
        ],
        "history": "option1",
        "contract": "option1",
        "funding": "option1",
        "liability": "option1",
        "exchange": "option1",
        "personalinformation": "option1",
        "dualuse": "option1",
        "ethics": "option1",
        "duration": "option1",
        "organizationtypeother": "This message is added to response if option5 is selected for organizationtype",
        "collaborationtypeother": "This message is added to response if option7 is included in collaboration types",
        "additionalinformation": "Additional information about project",
        "name": "A sample report",
        "fundinghistory": "option2",
        "fundingsource": "option1",
        "consortium": "option2",
        "organizationname": "",
        "ownerusername": "User",
        "creatorusername": "User",
        "neworganization": [
            {
                "name": "Custom organization A",
                "countrycode": "SWE"
            }
        ],
        "mainorganization": {
            "name": "Custom main organization",
            "countrycode": "CHN"
        }
    }
}

```

</details>

<details>

<summary>

**/reports/{id}** - GET: Fetch specific report

</summary>

Fetches a specific report, its relations, and its verbose risk report

Requires:

    - Authentication

Response:

Elements:

    - "reportDeails": {} - representation of report data in the database

    - "report": {} - risk report in readable form including localizations

    - "choices": {} - list of choices for form page options

Report and choices content can be used fill results and form pages.

Example response:

```

{
    "reportDetails": {
        "id": 58,
        "name": "A sample report",
        "collaborationHistoryId": 1,
        "consortiumId": 58,
        "contractInfoId": 1,
        "countryId": 152,
        "dualUseId": 1,
        "durationId": 1,
        "ethicsAssessmentId": 1,
        "hhroleId": 1,
        "liabilityId": 1,
        "fundingId": 58,
        "organizationTypeId": 5,
        "personalInformationId": 1,
        "userId": 1,
        "reportStatusId": 1,
        "mainOrganizationId": 382,
        "created_at": "2026-12-08T17:22:38.000Z",
        "updated_at": "2026-12-08T17:22:38.000Z",
        "reportStatus": {
            "id": 1,
            "code": "option1",
            "fi": "Suunniteltu",
            "en": "Planned",
            "createdAt": "2026-12-08T15:33:28.000Z",
            "updatedAt": "2026-12-08T15:33:28.000Z"
        },
        "reportSnapshots": [
            {
                "id": 36,
                "reportId": 58,
                "name": "A sample report",
                "ownerUsername": "User",
                "creatorUsername": "User",
                "organizationName": "",
                "additionalInformation": "Additional information about project",
                "organizationOther": "This message is added to response if option5 is selected for organizationtype",
                "collaborationOther": "",
                "collaboration": 3,
                "countryOverall": 2,
                "countryCorruption": 3,
                "countrySecurity": 2,
                "countryAcademicFreedom": 1,
                "countryPoliticalStability": 3,
                "countryDevelopment": 3,
                "countryGdpr": 3,
                "countrySanctions": 1,
                "countryRuleOfLaw": 3,
                "organization": 3,
                "financialOverall": 0,
                "financialExchange": 1,
                "financialScope": 1,
                "dualUse": 1,
                "ethics": 1,
                "created_at": "2026-12-08T17:22:38.000Z",
                "updated_at": "2026-12-08T17:22:38.000Z"
            }
        ],
        "collaborationHistory": {
            "id": 1,
            "code": "option1",
            "fi": "Kyllä",
            "en": "Yes",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "collaborationTypes": [
            {
                "id": 1,
                "code": "option1",
                "fi": "TKI-yhteistyö",
                "en": "Research Collaboration",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z",
                "ReportCollaborationType": {
                    "id": 78,
                    "reportId": 58,
                    "collaborationTypeId": 1,
                    "createdAt": "2026-12-08T17:22:38.000Z",
                    "updatedAt": "2026-12-08T17:22:38.000Z"
                }
            },
            {
                "id": 2,
                "code": "option2",
                "fi": "Koulutus/opetusyhteistyö",
                "en": "Education/Teaching Collaboration",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z",
                "ReportCollaborationType": {
                    "id": 79,
                    "reportId": 58,
                    "collaborationTypeId": 2,
                    "createdAt": "2026-12-08T17:22:38.000Z",
                    "updatedAt": "2026-12-08T17:22:38.000Z"
                }
            }
        ],
        "mainOrganization": {
            "id": 382,
            "countryId": 32,
            "code": null,
            "fi": "Custom main organization",
            "en": "Custom main organization",
            "country_code": "CHN",
            "added_manually": true,
            "createdAt": "2026-12-08T17:22:38.000Z",
            "updatedAt": "2026-12-08T17:22:38.000Z"
        },
        "consortium": {
            "id": 58,
            "consortiumTypeId": 2,
            "createdAt": "2026-12-08T17:22:38.000Z",
            "updatedAt": "2026-12-08T17:22:38.000Z",
            "consortiumType": {
                "id": 2,
                "code": "option2",
                "fi": "Monenkeskeinen",
                "en": "Multilateral",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            },
            "organizations": [
                {
                    "id": 123,
                    "countryId": 65,
                    "code": "IAU-017374",
                    "fi": "Christian University of Honduras",
                    "en": "Christian University of Honduras",
                    "country_code": "HND",
                    "added_manually": false,
                    "createdAt": "2026-12-08T15:33:31.000Z",
                    "updatedAt": "2026-12-08T15:33:31.000Z",
                    "ConsortiumOrganization": {
                        "id": 189,
                        "consortiumId": 58,
                        "organizationId": 123,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                },
                {
                    "id": 221,
                    "countryId": 116,
                    "code": "IAU-019885",
                    "fi": "Norwegian University of Life Sciences",
                    "en": "Norwegian University of Life Sciences",
                    "country_code": "NOR",
                    "added_manually": false,
                    "createdAt": "2026-12-08T15:33:32.000Z",
                    "updatedAt": "2026-12-08T15:33:32.000Z",
                    "ConsortiumOrganization": {
                        "id": 190,
                        "consortiumId": 58,
                        "organizationId": 221,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                },
                {
                    "id": 232,
                    "countryId": 121,
                    "code": "IAU-017376",
                    "fi": "Christian University of Panama",
                    "en": "Christian University of Panama",
                    "country_code": "PAN",
                    "added_manually": false,
                    "createdAt": "2026-12-08T15:33:32.000Z",
                    "updatedAt": "2026-12-08T15:33:32.000Z",
                    "ConsortiumOrganization": {
                        "id": 191,
                        "consortiumId": 58,
                        "organizationId": 232,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                },
                {
                    "id": 381,
                    "countryId": 152,
                    "code": null,
                    "fi": "Custom organization A",
                    "en": "Custom organization A",
                    "country_code": "SWE",
                    "added_manually": true,
                    "createdAt": "2026-12-08T17:22:38.000Z",
                    "updatedAt": "2026-12-08T17:22:38.000Z",
                    "ConsortiumOrganization": {
                        "id": 192,
                        "consortiumId": 58,
                        "organizationId": 381,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                },
                {
                    "id": 382,
                    "countryId": 32,
                    "code": null,
                    "fi": "Custom main organization",
                    "en": "Custom main organization",
                    "country_code": "CHN",
                    "added_manually": true,
                    "createdAt": "2026-12-08T17:22:38.000Z",
                    "updatedAt": "2026-12-08T17:22:38.000Z",
                    "ConsortiumOrganization": {
                        "id": 193,
                        "consortiumId": 58,
                        "organizationId": 382,
                        "createdAt": "2026-12-08T17:22:38.000Z",
                        "updatedAt": "2026-12-08T17:22:38.000Z"
                    }
                }
            ]
        },
        "contractInfo": {
            "id": 1,
            "code": "option1",
            "fi": "Kyllä",
            "en": "Yes",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "country": {
            "id": 152,
            "code": "SWE",
            "fi": "Ruotsi",
            "en": "Sweden",
            "dataYear": 2025,
            "corruption": 97.64,
            "security": 1,
            "politicalStability": 73.46,
            "academicFreedom": 0.934,
            "development": 5,
            "gdpr": 1,
            "sanctions": 1,
            "ruleOfLaw": 0.85227449,
            "createdAt": "2026-12-08T15:33:29.000Z",
            "updatedAt": "2026-12-08T15:33:29.000Z"
        },
        "ethicsAssessment": {
            "id": 1,
            "code": "option1",
            "fi": "Ei missään tapauksessa",
            "en": "Absolutely not",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "dualUse": {
            "id": 1,
            "code": "option1",
            "fi": "Kyllä",
            "en": "Yes",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "duration": {
            "id": 1,
            "code": "option1",
            "fi": "0-24 kk",
            "en": "0-24 months",
            "lowerlimit": 0,
            "upperlimit": 24,
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "hhrole": {
            "id": 1,
            "code": "option1",
            "fi": "Yhteistyön koordinaattori",
            "en": "Collaboration Coordinator",
            "createdAt": "2026-12-08T15:33:28.000Z",
            "updatedAt": "2026-12-08T15:33:28.000Z"
        },
        "liability": {
            "id": 1,
            "code": "option1",
            "fi": "0-20.000",
            "en": "0-20.000",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "funding": {
            "id": 58,
            "fundingOptionId": 1,
            "fundingSourceId": 1,
            "fundingHistoryId": 2,
            "fundingExchangeId": 1,
            "created_at": "2026-12-08T17:22:38.000Z",
            "updated_at": "2026-12-08T17:22:38.000Z",
            "fundingOption": {
                "id": 1,
                "code": "option1",
                "fi": "Kyllä",
                "en": "Yes",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            },
            "fundingSource": {
                "id": 1,
                "code": "option1",
                "fi": "Suomalainen julkisen sektorin toimija",
                "en": "Finnish public sector entity",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            },
            "fundingHistory": {
                "id": 2,
                "code": "option2",
                "fi": "Ei",
                "en": "No",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            },
            "fundingExchange": {
                "id": 1,
                "code": "option1",
                "fi": "Euromääräinen",
                "en": "In euros",
                "createdAt": "2026-12-08T15:33:33.000Z",
                "updatedAt": "2026-12-08T15:33:33.000Z"
            }
        },
        "organizationType": {
            "id": 5,
            "code": "option5",
            "fi": "Muu",
            "en": "Other",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "personalInformation": {
            "id": 1,
            "code": "option1",
            "fi": "Kyllä",
            "en": "Yes",
            "createdAt": "2026-12-08T15:33:33.000Z",
            "updatedAt": "2026-12-08T15:33:33.000Z"
        },
        "user": {
            "id": 1,
            "username": "User",
            "email": "user@testing.com",
            "role": "user",
            "created_at": "2026-12-08T15:33:28.000Z",
            "updated_at": "2026-12-08T16:57:58.000Z"
        }
    },
    "report": {
        "name": "A sample report",
        "ownername": "User",
        "creatorname": "User",
        "collaboration": {
            "title": {
                "fi": "Yhteistyön kokonaisriskiarvio",
                "en": "Overall Collaboration Risk Level"
            },
            "risk": 3,
            "description": {
                "fi": "Yhteistyön kokonaisriskitaso on merkittävä. Yksityiskohtaisemman riskiarvion toteuttaminen on suositeltavaa. Ryhdy myös toimenpiteisiin tunnistettujen riskien hallitsemiseksi.",
                "en": "Risk level is high. It is highly recommendable to undertake a more detailed risk assessment, and take action on individual risks indentified here."
            }
        },
        "country": {
            "overall": {
                "title": {
                    "fi": "Maan riskitaso",
                    "en": "Country Risk Level"
                },
                "risk": 2,
                "description": {
                    "fi": "Väliaikainen kuvausteksti tasolle 2",
                    "en": "Placeholder description for rating 2"
                }
            },
            "corruption": {
                "title": {
                    "fi": "Korruptio",
                    "en": "Corruption"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanin sijaintimaassa korruption riski on merkittävä. Ota tämä huomioon yhteistyön suunnittelussa ja toteutuksessa ja varmistu, ettet osallistu korruptioon.",
                    "en": "The risk of corruption in the partner organization’s country is significant. Take this into account when planning and implementing the collaboration, and ensure that you do not engage in any corrupt practices."
                }
            },
            "security": {
                "title": {
                    "fi": "Turvallisuustaso",
                    "en": "Security Level"
                },
                "risk": 2,
                "description": {
                    "fi": "Yhteistyömaahan matkustamiseen liittyy rajoituksia, jotka on syytä ottaa huomioon. Tutki tarkemmat yksityiskohdat ulkoministeriön matkustustiedotteista.",
                    "en": "Travelling to this country may be restricted. Please review details at the Ministry of Foreign Affairs travel advisory, in Finnish only. "
                }
            },
            "academicfreedom": {
                "title": {
                    "fi": "Akateeminen vapaus",
                    "en": "Academic Freedom"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, jossa akateeminen vapaus on hyvällä tasolla.",
                    "en": "Your collaboration partner is located in a country, where academic freedom is at a good level."
                }
            },
            "politicalstability": {
                "title": {
                    "fi": "Poliittinen vakaus",
                    "en": "Political Stability"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee poliittisesti epävakaassa maassa.",
                    "en": "Your partner organization is located in a politically unstable country."
                }
            },
            "development": {
                "title": {
                    "fi": "Maan kehittyineisyys",
                    "en": "Country Development Level"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee vähiten kehittyneessä maassa. Tämä ei itsessään ole välttämättä riski, mutta ota tämä kuitenkin huomioon yhteistyön suunnittelussa ja toteutuksessa",
                    "en": "Your partner is located in a least developed country. In and by itself, this is not a risk, but you should still take this into account in planning and implementing phases."
                }
            },
            "gdpr": {
                "title": {
                    "fi": "GDPR",
                    "en": "GDPR"
                },
                "risk": 3,
                "description": {
                    "fi": "Henkilötietojen luovuttamista koskee EU:n GDPR-sääntely.",
                    "en": "The transfer of personal data is subject to the EU’s GDPR regulations."
                }
            },
            "sanctions": {
                "title": {
                    "fi": "Pakotteet",
                    "en": "Sanctions"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, johon ei kohdistu YK- tai  EU-pakotteita. Pakotteilla ei siis ole vaikutusta yhteistyöhankkeeseesi.",
                    "en": "Your collaboration partner is located in a country, which is no sanctioned by UN or EU. Sanctions have no effect on your collaboration."
                }
            },
            "ruleoflaw": {
                "title": {
                    "fi": "Oikeusvalitio",
                    "en": "Rule of Law"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, jossa oikeusvaltioperiaate on vakavasti vaarantunut. Varmistu siitä, että yhteistyösopimuksen muotoilut oikeuspaikan ja riidanratkaisumekanismien osalta on mietiitty tarkasti ja konsultoi Haaga-Helian asiantuntijajuristeja.",
                    "en": "Your partner organization is located in a country where the rule of law is seriously compromised. Ensure that the collaboration agreement’s provisions regarding jurisdiction and dispute resolution mechanisms are carefully considered, and consult the university’s legal experts."
                }
            }
        },
        "organization": {
            "title": {
                "fi": "Organisaation riskitaso",
                "en": "Organization Risk Level"
            },
            "risk": 3,
            "description": {
                "fi": "Yhteistyöorganisaatiota ei löydy World Higher Education -tietokannasta. Varmista, että kyseessä on maansa viralliseen korkakoulujärjestelmään kuuluva yliopisto.",
                "en": "Collaboration organization is not part of the World Higher Education database and therefore likely not part of the higher education system of the country where it is based."
            }
        },
        "financial": {
            "overall": {
                "title": {
                    "fi": "Taloudellinen kokonaisriskitaso",
                    "en": "Overall Financial Risk Level"
                },
                "risk": 0,
                "description": {
                    "fi": "Virheellinen tai puuttuva riskiluokitus",
                    "en": "Invalid or missing risk level"
                }
            },
            "exchange": {
                "title": {
                    "fi": "Valuuttakurssiriski",
                    "en": "Exchange Rate"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyösi talous on sidottu Euroon, mikä on hyvä tapa välttää valuuttakurssiriskejä.",
                    "en": "Your collaboration is based on funding in Euro, which is a good away of avoiding currency risks."
                }
            },
            "scope": {
                "title": {
                    "fi": "Taloudellinen laajuus",
                    "en": "Fincancial scope"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyön taloudellinen laajuus ei ole merkittävä, eikä muodosta merkittävää riskiä. Varmista tarvittaessa ykskkösi talouden lähipalveluilta, että hankkeen budjetti on asianmukainen.",
                    "en": "The financial scope of the collaboration is not significant, and does not pose a substantial risk. Consult your unit's financial experts to make sure that the project budget is appropriate."
                }
            }
        },
        "dualuse": {
            "title": {
                "fi": "Kaksikäyttötuotteiden riskitaso",
                "en": "Dual-Use Products Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Antamiesi tietojen perusteella yhteistyö ei sisällä kaksoiskäyttöriskejä. Jos tästä kuitenkin on jotain epävarmuutta, tutustu yliopiston ohjeisiin.",
                "en": "Based on your response, this collaboration does not pose Dual Use risks. "
            }
        },
        "ethics": {
            "title": {
                "fi": "Eettinen riskitaso",
                "en": "Ethical Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Ilmoituksesi perusteella yhteistyössä ei ole erityisiä eettisiä haasteita.",
                "en": "Based on your response, this collaboration does not pose ethical challenges."
            }
        },
        "organizationname": "",
        "organizationtypeother": "This message is added to response if option5 is selected for organizationtype",
        "collaborationtypeother": "",
        "additionalinformation": "Additional information about project"
    },
    "choices": {
        "country": "SWE",
        "reportstatus": "option1",
        "organization": [
            123,
            221,
            232,
            381,
            382
        ],
        "organizationtype": "option5",
        "hhrole": "option1",
        "collaborationtype": [
            "option1",
            "option2"
        ],
        "history": "option1",
        "contract": "option1",
        "funding": "option1",
        "liability": "option1",
        "exchange": "option1",
        "personalinformation": "option1",
        "dualuse": "option1",
        "ethics": "option1",
        "duration": "option1",
        "organizationtypeother": "This message is added to response if option5 is selected for organizationtype",
        "collaborationtypeother": "",
        "additionalinformation": "Additional information about project",
        "name": "A sample report",
        "fundinghistory": "option2",
        "fundingsource": "option1",
        "consortium": "option2",
        "organizationname": "",
        "ownerusername": "User",
        "creatorusername": "User",
        "neworganization": [],
        "mainorganization": 382
    }
}

```

</details>

<details>

<summary>

**/reports/{id}** - PATCH: Update a specific report

</summary>

Uses the same function as saving the report and updating is done instead of creation of id param is found.

Requires:

    - Authentication, ownership or admin

Response elements:

    - "reportDeails": {} - representation of report data in the database

    - "report": {} - risk report in readable form including localizations

    - "choices": {} - list of choices for form page options

Report and choices content can be used fill results and form pages.

Response body:

```
{
    "message": "Report by the id of 19 has been saved.",
    "reportDetails": {
        "id": 19,
        "name": "Sample report",
        "collaborationHistoryId": 1,
        "consortiumId": 19,
        "contractInfoId": 1,
        "countryId": 152,
        "dualUseId": 1,
        "durationId": 1,
        "ethicsAssessmentId": 1,
        "hhroleId": 1,
        "liabilityId": 1,
        "fundingId": 19,
        "organizationTypeId": 5,
        "personalInformationId": 1,
        "userId": 1,
        "reportStatusId": 1,
        "mainOrganizationId": 387,
        "created_at": "2026-12-08T15:49:22.000Z",
        "updated_at": "2026-12-08T17:25:22.000Z"
    },
    "report": {
        "name": "Sample report",
        "ownername": "User",
        "creatorname": "User",
        "collaboration": {
            "title": {
                "fi": "Yhteistyön kokonaisriskiarvio",
                "en": "Overall Collaboration Risk Level"
            },
            "risk": 3,
            "description": {
                "fi": "Yhteistyön kokonaisriskitaso on merkittävä. Yksityiskohtaisemman riskiarvion toteuttaminen on suositeltavaa. Ryhdy myös toimenpiteisiin tunnistettujen riskien hallitsemiseksi.",
                "en": "Risk level is high. It is highly recommendable to undertake a more detailed risk assessment, and take action on individual risks indentified here."
            }
        },
        "country": {
            "overall": {
                "title": {
                    "fi": "Maan riskitaso",
                    "en": "Country Risk Level"
                },
                "risk": 2,
                "description": {
                    "fi": "Väliaikainen kuvausteksti tasolle 2",
                    "en": "Placeholder description for rating 2"
                }
            },
            "corruption": {
                "title": {
                    "fi": "Korruptio",
                    "en": "Corruption"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanin sijaintimaassa korruption riski on merkittävä. Ota tämä huomioon yhteistyön suunnittelussa ja toteutuksessa ja varmistu, ettet osallistu korruptioon.",
                    "en": "The risk of corruption in the partner organization’s country is significant. Take this into account when planning and implementing the collaboration, and ensure that you do not engage in any corrupt practices."
                }
            },
            "security": {
                "title": {
                    "fi": "Turvallisuustaso",
                    "en": "Security Level"
                },
                "risk": 2,
                "description": {
                    "fi": "Yhteistyömaahan matkustamiseen liittyy rajoituksia, jotka on syytä ottaa huomioon. Tutki tarkemmat yksityiskohdat ulkoministeriön matkustustiedotteista.",
                    "en": "Travelling to this country may be restricted. Please review details at the Ministry of Foreign Affairs travel advisory, in Finnish only. "
                }
            },
            "academicfreedom": {
                "title": {
                    "fi": "Akateeminen vapaus",
                    "en": "Academic Freedom"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, jossa akateeminen vapaus on hyvällä tasolla.",
                    "en": "Your collaboration partner is located in a country, where academic freedom is at a good level."
                }
            },
            "politicalstability": {
                "title": {
                    "fi": "Poliittinen vakaus",
                    "en": "Political Stability"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee poliittisesti epävakaassa maassa.",
                    "en": "Your partner organization is located in a politically unstable country."
                }
            },
            "development": {
                "title": {
                    "fi": "Maan kehittyineisyys",
                    "en": "Country Development Level"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee vähiten kehittyneessä maassa. Tämä ei itsessään ole välttämättä riski, mutta ota tämä kuitenkin huomioon yhteistyön suunnittelussa ja toteutuksessa",
                    "en": "Your partner is located in a least developed country. In and by itself, this is not a risk, but you should still take this into account in planning and implementing phases."
                }
            },
            "gdpr": {
                "title": {
                    "fi": "GDPR",
                    "en": "GDPR"
                },
                "risk": 3,
                "description": {
                    "fi": "Henkilötietojen luovuttamista koskee EU:n GDPR-sääntely.",
                    "en": "The transfer of personal data is subject to the EU’s GDPR regulations."
                }
            },
            "sanctions": {
                "title": {
                    "fi": "Pakotteet",
                    "en": "Sanctions"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, johon ei kohdistu YK- tai  EU-pakotteita. Pakotteilla ei siis ole vaikutusta yhteistyöhankkeeseesi.",
                    "en": "Your collaboration partner is located in a country, which is no sanctioned by UN or EU. Sanctions have no effect on your collaboration."
                }
            },
            "ruleoflaw": {
                "title": {
                    "fi": "Oikeusvalitio",
                    "en": "Rule of Law"
                },
                "risk": 3,
                "description": {
                    "fi": "Yhteistyökumppanisi sijaitsee maassa, jossa oikeusvaltioperiaate on vakavasti vaarantunut. Varmistu siitä, että yhteistyösopimuksen muotoilut oikeuspaikan ja riidanratkaisumekanismien osalta on mietiitty tarkasti ja konsultoi Haaga-Helian asiantuntijajuristeja.",
                    "en": "Your partner organization is located in a country where the rule of law is seriously compromised. Ensure that the collaboration agreement’s provisions regarding jurisdiction and dispute resolution mechanisms are carefully considered, and consult the university’s legal experts."
                }
            }
        },
        "organization": {
            "title": {
                "fi": "Organisaation riskitaso",
                "en": "Organization Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Yhteistyöyliopisto on listattu World Higher Education -tietokannassa. Tämä tarkoittaa, että yliopisto kuuluu varmuudella sijaintimaansa viralliseen koulutusjärjestelmään. Tämä on minimtaso, eikä välttämättä ole tae sen laadusta.",
                "en": "The partner university is listed in the World Higher Education database. This means that the university is officially part of its country’s education system. This represents a minimum standard and does not necessarily guarantee the quality of the institution."
            }
        },
        "financial": {
            "overall": {
                "title": {
                    "fi": "Taloudellinen kokonaisriskitaso",
                    "en": "Overall Financial Risk Level"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyön taloudellinen laajuus ei ole merkittävä, eikä muodosta merkittävää riskiä. Varmista tarvittaessa ykskkösi talouden lähipalveluilta, että hankkeen budjetti on asianmukainen.",
                    "en": "The financial scope of the collaboration is not significant and does not pose a major risk. If necessary, consult your unit’s financial services to ensure that the project budget is appropriate."
                }
            },
            "exchange": {
                "title": {
                    "fi": "Valuuttakurssiriski",
                    "en": "Exchange Rate"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyösi talous on sidottu Euroon, mikä on hyvä tapa välttää valuuttakurssiriskejä.",
                    "en": "Your collaboration is based on funding in Euro, which is a good away of avoiding currency risks."
                }
            },
            "scope": {
                "title": {
                    "fi": "Taloudellinen laajuus",
                    "en": "Fincancial scope"
                },
                "risk": 1,
                "description": {
                    "fi": "Yhteistyön taloudellinen laajuus ei ole merkittävä, eikä muodosta merkittävää riskiä. Varmista tarvittaessa ykskkösi talouden lähipalveluilta, että hankkeen budjetti on asianmukainen.",
                    "en": "The financial scope of the collaboration is not significant, and does not pose a substantial risk. Consult your unit's financial experts to make sure that the project budget is appropriate."
                }
            }
        },
        "dualuse": {
            "title": {
                "fi": "Kaksikäyttötuotteiden riskitaso",
                "en": "Dual-Use Products Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Antamiesi tietojen perusteella yhteistyö ei sisällä kaksoiskäyttöriskejä. Jos tästä kuitenkin on jotain epävarmuutta, tutustu yliopiston ohjeisiin.",
                "en": "Based on your response, this collaboration does not pose Dual Use risks. "
            }
        },
        "ethics": {
            "title": {
                "fi": "Eettinen riskitaso",
                "en": "Ethical Risk Level"
            },
            "risk": 1,
            "description": {
                "fi": "Ilmoituksesi perusteella yhteistyössä ei ole erityisiä eettisiä haasteita.",
                "en": "Based on your response, this collaboration does not pose ethical challenges."
            }
        },
        "organizationname": "Add name here if other is selected for organization",
        "organizationtypeother": "This message is added to response if option5 is selected for organizationtype",
        "collaborationtypeother": "This message is added to response if option7 is included in collaboration types",
        "additionalinformation": "Additional information about project"
    },
    "choices": {
        "country": "SWE",
        "reportstatus": "",
        "organization": [
            123,
            200
        ],
        "organizationtype": "option5",
        "hhrole": "option1",
        "collaborationtype": [
            "option1",
            "option2",
            "option3",
            "option4",
            "option7"
        ],
        "history": "option1",
        "contract": "option1",
        "funding": "option1",
        "liability": "option1",
        "exchange": "option1",
        "personalinformation": "option1",
        "dualuse": "option1",
        "ethics": "option1",
        "duration": "option1",
        "organizationtypeother": "",
        "collaborationtypeother": "This message is added to response if option7 is included in collaboration types",
        "additionalinformation": "Additional information about project",
        "name": "Sample report",
        "fundinghistory": "option1",
        "fundingsource": "option2",
        "consortium": "option2",
        "organizationname": "Add name here if other is selected for organization",
        "ownerusername": "User",
        "creatorusername": "User",
        "neworganization": [
            {
                "name": "Manually added org",
                "countrycode": "USA"
            }
        ],
        "mainorganization": {
            "name": "Custom main organization",
            "countrycode": "SWE"
        }
    }
}

```

</details>

<details>

<summary>

**/reports/{id}** - DELETE: Delete specific report

</summary>

Requires:

    - Authentication, ownership or admin

</details>

<details>

<summary>

**/reports/{id}/status** - PATCH: Set new status for report

</summary>

Requires:

    - Authentication, ownership or admin

Request body:

```
{
    "status": "option2"
}
```

Valid values #description after:

```
status: option1 | option2 | option3 | option4 | option5 # Suunniteltu / Planned | Hyväksytty/Accepted | Hylätty/Rejected | | Käynnissä/In Progress | Valmis/Finished
```

Example response:

```
{
    "message": "Report 2 status set to option2",
    "details": {
        "report": {
            "name": "Example report",
            "status": {
                "fi": "Hyväksytty",
                "en": "Accepted"
            }
        }
    }
}
```


</details>

<details>

<summary>

**/formcontent** - GET: Content for most form page selections

</summary>

Requires:

    - Authentication

Includes:

    - name

    - hhRole

    - consortium

    - collaborationHistory

    - organizationType

    - contract

    - collaborationType

    - externalFunding

        - fundingExchange

        - fundingSource

        - fundingHistory

    - liability

    - personalInformation

    - dualUse

    - ethics

    - duration

    - additionalInformation

Response: 

```

{
    "name": {
        "type": "TextField",
        "placeholder": {
            "fi": "Projektin nimi",
            "en": "Project name"
        }
    },
    "hhrole": {
        "type": "SingleChoice",
        "fi": "Haaga-Helia ammattikorkeakoulun rooli yhteistyössä",
        "en": "Haaga-Helia university of applied sciences role in collaboration",
        "options": [
            {
                "code": "option1",
                "fi": "Yhteistyön koordinaattori",
                "en": "Collaboration Coordnator"
            },
            {
                "code": "option2",
                "fi": "Kumppani tai tasaveroinen partner",
                "en": "Partner"
            },
            {
                "code": "option3",
                "fi": "Muu",
                "en": "Other"
            }
        ],
        "other": {
            "type": "TextField",
            "placeholder": {
                "fi": "Tarkenna",
                "en": "Please specify"
            }
        }
    },
    "consortium": {
        "type": "SingleChoice",
        "fi": "Yhteistyökonsortion koostumus",
        "en": "Composition of the Collaboration Consortium",
        "options": [
            {
                "code": "option1",
                "fi": "Kahdenvälinen",
                "en": "Bilateral"
            },
            {
                "code": "option2",
                "fi": "Monenkeskeinen",
                "en": "Multilateral"
            }
        ]
    },
    "history": {
        "type": "SingleChoice",
        "fi": "Onko yhteistyöorganisaation kanssa tehty onnistunutta yhteistyötä aiemmin?",
        "en": "Has there been previous successful cooperation with the organization?",
        "options": [
            {
                "code": "option1",
                "fi": "Kyllä",
                "en": "Yes"
            },
            {
                "code": "option2",
                "fi": "Ei",
                "en": "No"
            }
        ]
    },
    "organizationtype": {
        "type": "SingleChoice",
        "fi": "Yhteistyöorganisaation tyyppi?",
        "en": "Type of Partner Organization?",
        "options": [
            {
                "code": "option1",
                "fi": "TKI-yhteistyö",
                "en": "Research Collaboration"
            },
            {
                "code": "option2",
                "fi": "Koulutus/opetusyhteistyö",
                "en": "Education/Teaching Collaboration"
            },
            {
                "code": "option3",
                "fi": "Koulutusvienti",
                "en": "Export of Education"
            },
            {
                "code": "option4",
                "fi": "Kansainvälinen opiskelijaliikkuvuus",
                "en": "International Student Mobility"
            },
            {
                "code": "option5",
                "fi": "Kansainvälinen henkilöstöliikkuvuus",
                "en": "International Staff Mobility"
            },
            {
                "code": "option6",
                "fi": "Yhteistutkintoyhteistyö",
                "en": "Joint Degree Collaboration"
            },
            {
                "code": "option7",
                "fi": "Muu",
                "en": "Other"
            }
        ],
        "other": {
            "type": "TextField",
            "placeholder": {
                "fi": "Tarkenna",
                "en": "Please specify"
            }
        }
    },
    "contract": {
        "type": "SingleChoice",
        "fi": "Onko kirjallinen sopimus solmittu tai tullaanko sellainen solmimaan ennen yhteistyön aloittamista?",
        "en": "Has a written agreement been signed, or will one be signed before the collaboration begins?",
        "options": [
            {
                "code": "option1",
                "fi": "Kyllä",
                "en": "Yes"
            },
            {
                "code": "option2",
                "fi": "Ei",
                "en": "No"
            }
        ]
    },
    "collaborationtype": {
        "type": "MultiChoice",
        "fi": "Yhteistyön muodot?",
        "en": "Forms of Collaboration",
        "options": [
            {
                "code": "option1",
                "fi": "TKI-yhteistyö",
                "en": "Research Collaboration"
            },
            {
                "code": "option2",
                "fi": "Koulutus/opetusyhteistyö",
                "en": "Education/Teaching Collaboration"
            },
            {
                "code": "option3",
                "fi": "Koulutusvienti",
                "en": "Export of Education"
            },
            {
                "code": "option4",
                "fi": "Kansainvälinen opiskelijaliikkuvuus",
                "en": "International Student Mobility"
            },
            {
                "code": "option5",
                "fi": "Kansainvälinen henkilöstöliikkuvuus",
                "en": "International Staff Mobility"
            },
            {
                "code": "option6",
                "fi": "Yhteistutkintoyhteistyö",
                "en": "Joint Degree Collaboration"
            },
            {
                "code": "option7",
                "fi": "Muu",
                "en": "Other"
            }
        ],
        "other": {
            "type": "TextField",
            "placeholder": {
                "fi": "Tarkenna",
                "en": "Please specify"
            }
        }
    },
    "funding": {
        "type": "SingleChoice",
        "fi": "Sisältyykö yhteistyöhön ulkopuolista rahoitusta?",
        "en": "Does the collaboration involve external funding?",
        "options": [
            {
                "code": "option1",
                "fi": "Kyllä",
                "en": "Yes"
            },
            {
                "code": "option2",
                "fi": "Ei",
                "en": "No"
            }
        ],
        "exchange": {
            "type": "SingleSelect",
            "fi": "Valitse valuutta",
            "en": "Select currency",
            "options": [
                {
                    "code": "option1",
                    "fi": "Eorumääräinen",
                    "en": "In euros"
                },
                {
                    "code": "option2",
                    "fi": "Osittain euromääräinen",
                    "en": "Partially in euros"
                },
                {
                    "code": "option3",
                    "fi": "Muussa valuutassa kuin euroissa",
                    "en": "In currency other than euros"
                }
            ],
            "placeholder": {
                "fi": "Rahoitukseen liittyvä vaihto",
                "en": "Funding exchange"
            }
        },
        "fundingsource": {
            "type": "SingleSelect",
            "fi": "Valitse rahoittajan tyyppi",
            "en": "Select funding organization type",
            "options": [
                {
                    "code": "option1",
                    "fi": "Suomalainen julkisen sektorin toimija",
                    "en": "Finnish public sector entity"
                },
                {
                    "code": "option2",
                    "fi": "Suomalainen säätiö tai vastaava",
                    "en": "Finnish foundation or equivalent"
                },
                {
                    "code": "option3",
                    "fi": "Suomalainen yritys",
                    "en": "Finnish corporation"
                },
                {
                    "code": "option4",
                    "fi": "Muu suomalainen rahoittaja",
                    "en": "Finnish source other than the above"
                },
                {
                    "code": "option5",
                    "fi": "Ulkomainen julkisen sektorin toimija",
                    "en": "Foreign public sector entity"
                },
                {
                    "code": "option6",
                    "fi": "Ulkomainen säätiö tai vastaava",
                    "en": "Foreign foundation or equivalent"
                },
                {
                    "code": "option7",
                    "fi": "Ulkomainen yritys",
                    "en": "Foreign corporation"
                },
                {
                    "code": "option8",
                    "fi": "Muu ulkomainen rahoittaja",
                    "en": "Foreign entity other than the above"
                }
            ],
            "placeholder": {
                "fi": "Rahoituksen lähde",
                "en": "Funding source"
            }
        },
        "fundinghistory": {
            "type": "SingleSelect",
            "fi": "Valitse aiempi historia",
            "en": "Select prior history",
            "options": [
                {
                    "code": "option1",
                    "fi": "Kyllä",
                    "en": "Yes"
                },
                {
                    "code": "option2",
                    "fi": "Ei",
                    "en": "No"
                }
            ],
            "placeholder": {
                "fi": "Aiempi rahoitushistoria",
                "en": "Funding history"
            }
        }
    },
    "liability": {
        "type": "SingleChoice",
        "fi": "Anna arvio yhteistyön taloudellisista kokonaisvastuista (sis. omarahoitus) sen kokonaiskeston aikana.",
        "en": "Provide an estimate of the collaboration’s total financial responsibilities (including self-funding) for the university over its entire duration.",
        "options": [
            {
                "code": "option1",
                "fi": "0-20.000",
                "en": "0-20.000"
            },
            {
                "code": "option2",
                "fi": "20.000-50.000",
                "en": "20.000-50.000"
            },
            {
                "code": "option3",
                "fi": "Yli 50.000",
                "en": "Over 50.000"
            }
        ]
    },
    "personalinformation": {
        "type": "SingleChoice",
        "fi": "Onko mahdollista, että yhteistyössä siirretään henkilötietoja yhteistyökumppaneille?",
        "en": "Is it possible that personal data will be transferred to the partner organization during the collaboration?",
        "options": [
            {
                "code": "option1",
                "fi": "Kyllä",
                "en": "Yes"
            },
            {
                "code": "option2",
                "fi": "Ei",
                "en": "No"
            },
            {
                "code": "option3",
                "fi": "Ei tiedossa",
                "en": "Unknown"
            }
        ]
    },
    "dualuse": {
        "type": "SingleChoice",
        "fi": "Onko mahdollista, että yhteistyössä siirtyy sotilaskäyttöön soveltuvaa teknologiaa tai osaamista kumppanille (vrt. Dual Use)?",
        "en": "Is it possible that technology or expertise suitable for military use (i.e., Dual Use) will be transferred to the partner organization during the collaboration?",
        "options": [
            {
                "code": "option1",
                "fi": "Kyllä",
                "en": "Yes"
            },
            {
                "code": "option2",
                "fi": "Ei",
                "en": "No"
            },
            {
                "code": "option3",
                "fi": "Ei tiedossa",
                "en": "Unknown"
            }
        ]
    },
    "ethics": {
        "type": "SingleChoice",
        "fi": "Arvioi, sisältääkö yhteistyö eettisiä ongelmakohtia (ihmisoikeudet, tasa-arvo, yhdenvertaisuus) tai ristiriitaa Haaga-Helian arvojen kanssa.",
        "en": "Assess whether the collaboration involves any ethical issues (human rights, equality, non-discrimination) or conflicts with the university's values.",
        "options": [
            {
                "code": "option1",
                "fi": "Ei missään tapauksessa",
                "en": "Absolutely not"
            },
            {
                "code": "option2",
                "fi": "Melko varmasti ei",
                "en": "Most likely not"
            },
            {
                "code": "option3",
                "fi": "Ehkä",
                "en": "Possibly"
            },
            {
                "code": "option4",
                "fi": "Melko varmasti",
                "en": "Very likely"
            },
            {
                "code": "option5",
                "fi": "Varmasti",
                "en": "Definitely"
            }
        ]
    },
    "duration": {
        "type": "SingleChoice",
        "fi": "Mikä on yhteistyön kesto?",
        "en": "Duration of Collaboration",
        "options": [
            {
                "code": "option1",
                "fi": "0-24 kk",
                "en": "0-24 months"
            },
            {
                "code": "option2",
                "fi": "24-60 kk",
                "en": "24-60 months"
            },
            {
                "code": "option3",
                "fi": "yli 60 kk",
                "en": "Over 60 months"
            }
        ]
    },
    "additionalinformation": {
        "type": "TextField",
        "fi": "Tähän kenttään voi esimerkiksi kirjoittaa tärkeitä lisätietoja yhteistyöstä.",
        "en": "In this field, you can enter important additional information about the collaboration.",
        "placeholder": {
            "fi": "Lisätietoja",
            "en": "Additional information"
        }
    }
}

```

</details>

<details>

<summary>

**/tokenstatus** - GET: Check auth token validity

</summary>
    - Uses Bearer authentication to look for valid token.

Responses:

    - Success: {"token": "accepted"}
    
    - Failed: failure status response from auth middleware

</details>

<details>

<summary>

**/tokenstatusadmin** - GET: Check admin auth token validity

</summary>

Checks for token authenticity and if that passes checks for admin role.

Responses:

    - Authentic token with admin role: {"adminAccess" : true}

    - Authentic token without admin role: {"message": "Admin status required"}

    - Token check failed: failure status response from auth middleware

</details>

<details>

<summary>

**/defaultuser** - GET: Generates default user or updates it to default values

</summary>

Creates default user. Updates values to default if email is already present.

Requires following env variables set:

```
DEFAULT_USER_USERNAME=username
DEFAULT_USER_PASSWORD=password
DEFAULT_USER_EMAIL=email
DEFAULT_USER_ROLE=user
```

</details>

<details>

<summary>

**/defaultadmin** - GET: Generates default admin or updates it to default values

</summary>

Creates default user with admin role. Updates values to default if email is already present.

Requires following env variables set:

```
DEFAULT_ADMIN_USERNAME=adminUsername
DEFAULT_ADMIN_PASSWORD=adminPassword
DEFAULT_ADMIN_EMAIL=email
DEFAULT_ADMIN_ROLE=admin
```

</details>

## Environment variables

All backend environment variables are listed in [`.env.example`](.env.example) in the project root. It is the single source of truth: if you add a new variable to the code, add it to `.env.example` too.

Create your own `.env` from it:

```bash
cp .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

Then fill in your own values.

- `.env` is in `.gitignore`. **Never commit it.** It contains passwords and secrets.
- `DB_HOST=localhost` is used when running the backend directly with `npm run dev`. With Docker Compose it is overridden automatically (see below).
- `DEFAULT_USER_*` and `DEFAULT_ADMIN_*` are the credentials used to log in via `/login`.
- Extra users (`EXTRA_USER_1..5_*`) are created on startup if all four values are set. The placeholder values in `.env.example` are for local development only.
- Database settings (`DB_*`) are used by the app **and** by the migration tool. `DB_USERNAME` must not be `root` and `DB_PASSWORD` must not be empty when you use the Docker database. If port 3306 on your machine is already used by another MariaDB/MySQL, set `DB_PORT=3307`. `DB_SSL=true` is only for remote databases that require SSL. Details: [docs/migrations.md](docs/migrations.md#4-setting-up-your-environment).

## Database and migrations

The database structure is managed with **migrations** ([Sequelize-CLI](https://sequelize.org/docs/v6/other-topics/migrations/)). A migration is a small file in `db/migrations/` that describes one change to the database, so the schema has a reviewed history in git and can be changed without deleting data. Models (`src/data/models/`) describe how the code sees the tables, migrations change the real database, and a schema change updates both.

> **Current status:** the switch to migrations is complete. The application never drops or recreates tables, the schema is created and changed only by migrations, the server stops on start if a migration is pending, and data survives restarts. The migration commands act on whatever database your `.env` points to, so check `DB_HOST` first. To start over with an empty local database run `npm run db:reset`. Known issues are listed in [docs/migrations.md](docs/migrations.md#13-known-issues-and-design-choices).

Setup order for a local environment (full explanation, variations and troubleshooting in [docs/migrations.md](docs/migrations.md#4-setting-up-your-environment)):

```bash
npm ci
cp .env.example .env        # then fill in the DB_* values, see the notes above
docker compose -f docker-compose-dbbe.yaml up -d --wait hh_secur_db_service
npm run migrate             # builds the schema (25 tables + SequelizeMeta); npm run dev also does this first
npm run dev
```

| Goal | Command |
|---|---|
| Apply pending migrations | `npm run migrate` |
| See what has run | `npm run migrate:status` |
| Undo the latest migration (local only, never on a shared database) | `npm run migrate:undo` |
| Create a new empty migration | `npm run migrate:new -- name-of-the-change` |
| Delete and rebuild the local database (local only, deletes all local data) | `npm run db:reset` |

The full guide explains what migrations are, the good practices (**never edit a merged migration, add a new one**), how to change the schema, backups, deployment and troubleshooting, with links to the official documentation: **[docs/migrations.md](docs/migrations.md)**.

## Default users (Rahti)

The usernames and passwords are now in Teams → DevOps channel → Shared → usernames_passwords.docx.



# Docker Compose Guide (HH-SECUR-be)

## 1. Prerequisites

* Docker Desktop running (check with `docker info`, should return no error)
* `.env` file in the project root, created from `.env.example` (see [Environment variables](#environment-variables)). Every developer needs their own copy on their own machine.

## 2. How Compose uses `.env`

Both containers read the same `.env` file (`env_file: .env`). Compose sets some values automatically, so you don't need separate variables for them:

| Container | Variable | Set to |
|---|---|---|
| backend | `DB_HOST` | `hh_secur_db_service` (Docker network service name) |
| backend | `DB_PORT` | `3306` (MariaDB's internal port) |
| database | `MARIADB_USER` | value of `DB_USERNAME` |
| database | `MARIADB_PASSWORD` | value of `DB_PASSWORD` |
| database | `MARIADB_DATABASE` | value of `DB_DATABASE` |

The backend port on the host is taken from `PORT`.

> **Note:** `DB_USERNAME` must **not** be `root`. The MariaDB image refuses to create a user named `root`, so the database container won't start. Use any other username. The root account's password is set separately with `MARIADB_ROOT_PASSWORD`.

## 3. Starting it up

First time, or whenever the code / Dockerfile / package.json has changed:

```bash
docker compose -f docker-compose-dbbe.yaml up --build
```

If the image is already built and nothing has changed since, `--build` isn't needed. Plain `up` is enough and starts faster:

```bash
docker compose -f docker-compose-dbbe.yaml up
```

Both commands run the same basic sequence:

1. The backend image is built from the `Dockerfile` if needed (`npm ci` → `npm run build`).
2. `hh_secur_db_service` (MariaDB) starts, and Compose waits until it is healthy (`healthcheck`).
3. `hh_secur_be_service` starts once the database is healthy. It connects to the database internally via `hh_secur_db_service`, not `localhost`. `npm start` runs the pending migrations first and then the server.

Add `-d` to either command to run in the background:

```bash
docker compose -f docker-compose-dbbe.yaml up -d
```

Check what already exists:

```bash
docker compose -f docker-compose-dbbe.yaml ps
docker images
```

## 4. Signs of success in the logs

```
Backend is running
Succsefully connected to database
API running on 3000
```

Before these you should see the migration output of `npm run migrate`. On an empty database the seed also logs `INSERT INTO` lines (users, countries, organizations, form options). On later starts the existing rows are found and kept.

## 5. Testing

```bash
curl http://localhost:3000/status
```

→ `{"ok": true}`

> **PowerShell:** `curl` is an alias for `Invoke-WebRequest` there. Use `curl.exe` instead.

The full test flow (login, tokens, default users), in short:

1. `POST /login` → get a token
2. `GET /defaultuser` and `GET /defaultadmin` create test users in the DB
3. `GET /users/{id}` fetches them

## 6. Stopping it

```bash
docker compose -f docker-compose-dbbe.yaml down
```

The database persists across restarts in the named volume (`hh_secur_db_data`). The backend does not drop or recreate tables, so saved data survives (the seeded reference data is rewritten from the code on each start, see [seed data](docs/migrations.md#9-seed-data-and-migrations)). Add `-v` if you want a clean, empty database:

```bash
docker compose -f docker-compose-dbbe.yaml down -v
```

> **Important:** MariaDB reads `MARIADB_*` (and therefore `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` and `MARIADB_ROOT_PASSWORD`) **only when the volume is empty**. If you change any of these values, run `down -v` before starting again. Otherwise the old credentials are still in use.

## 7. Common pitfalls (we already hit these)

* **Docker Desktop not running:** you get an `npipe` error right away.
* **`package-lock.json` excluded from the build:** `.dockerignore` must not exclude it. This is already fixed at `.dockerignore:48`, but if the `#` in front is ever removed by accident, `npm ci` will fail during the build.
* **`DB_USERNAME=root`:** the database container fails to start. Use a non-root username.
* **Changed `DB_*` values without `down -v`:** the database still has the old user and password, so the backend gets `Access denied`.
* **Only `.env.example` updated:** Compose reads `.env`, not `.env.example`. Copy new variables into your own `.env` as well. For example, extra users are skipped silently if their values are missing from `.env`.
* **Forgetting `--build` after a code change:** the container starts with the old code and your changes won't show up.
* **Empty `DB_PASSWORD`:** the MariaDB image then does not create the user at all, and every login fails with `Access denied (using password: NO)`. Set a password and run `down -v`.
* **Another database already uses port 3306 on your machine** (a Windows service, XAMPP, Homebrew...): `localhost:3306` then reaches *that* server and not the container, and you get `Access denied for user '...'@'localhost'` with the correct password. Set `DB_PORT=3307` in `.env` and run `up -d` again. Details in [docs/migrations.md](docs/migrations.md#43-port-3306-is-already-in-use).


## Testing

API tests are written with [Playwright](https://playwright.dev/) (`@playwright/test`). Test files live in `tests/api/`, shared helpers in `tests/api/helpers/`.

| Test file | Covers |
|---|---|
| `login.spec.ts` | `/login` |
| `tokenStatus.spec.ts`, `tokenStatusAdmin.spec.ts` | `/tokenstatus`, `/tokenstatusadmin` |
| `defaultUser.spec.ts`, `defaultAdmin.spec.ts` | `/defaultuser`, `/defaultadmin` |
| `users.spec.ts` | `/users` |
| `countries.spec.ts` | `/countries` |
| `organizations.spec.ts` | `/organizations` |
| `formContent.spec.ts` | `/formcontent`, `/reportstatusoptions` |
| `reports.spec.ts` | `/calculaterisk`, `/reports`, `/reports/:id/status` |

### Requirements

* The backend API must be running and reachable (default: `http://localhost:3000`).
* The database must be running and reachable by the API.
* The `.env` file must be set up from `.env.example` (see [Environment variables](#environment-variables)), especially `JWT_SECRET`, `DB_*` and `DEFAULT_USER_*` / `DEFAULT_ADMIN_*`.
* Docker Desktop must be running if you use Docker Compose.
* Dependencies must be installed. Run `npm install` after pulling new changes.

Start the API and database with Docker Compose (`--build` makes sure the API runs your latest code):

```
docker compose -f docker-compose-dbbe.yaml up -d --build
```

Or start only the database with Docker and run the API locally:

```
docker compose -f docker-compose-dbbe.yaml up -d --wait hh_secur_db_service
npm run dev
```

`npm run dev` runs the database migrations first. If the migration reports that the database was built from older models and the local data is disposable, rebuild it with `npm run db:reset` (**deletes all local data**).

### Test data

The default user and admin are created or reset before the test run by a Playwright `globalSetup` that calls `/defaultuser` and `/defaultadmin`. Reference data (countries, organizations, form options) is added when the API starts. No manual seeding is needed.

The tests create their own temporary users, countries, organizations and reports, and delete them afterwards. Because they write to the database, run them only against a local or test environment, never against production.

### Running the tests

```
npm test
```

Runs the full Playwright suite headlessly against the API.

```
npm run test:ui
```

Opens Playwright's UI mode for interactively running and debugging individual tests.

By default, tests target `http://localhost:3000` (or `PORT` from `.env`). To point tests at a different URL, set `API_BASE_URL`:

```
API_BASE_URL=http://localhost:4000 npm test
```

PowerShell:

```powershell
$env:API_BASE_URL="http://localhost:4000"; npm test
```

## Documentation

- [Database migrations: introduction, environment setup, rules, deployment, troubleshooting](docs/migrations.md)
- [Database model and table explanations](docs/database_model.md)
