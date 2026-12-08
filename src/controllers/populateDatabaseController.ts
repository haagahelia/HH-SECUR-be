import { Request, Response } from "express";
import repository from "../data/repository/repository";
import { addCountryData } from "../utils/countryData.js";
import { organizations } from "../utils/organizations"; //commented out until deployment works with limited selection
import { organizationsLimited } from "../utils/organizationsLimited"; //Alternative limited organizations source
import Duration from "../data/models/Duration";
import { addExtraUsers } from "./testController";

// Function for populating the database
export const populateDatabase = async (req: Request, res: Response) => {
    await addHHRole();
    await addReportStatuses();
    await addCountryData();
    await addOrganizations();
    await addCollaborationTypes();
    await addConsortiumTypes();
    await addOrganizationType();
    await addDuration();
    await addCollaborationHistory();
    await addContractInfo();
    await addEthicsAssessment();
    await addLiability();
    await addDualUse();
    await addPersonalInformation();
    await addFundingOption();
    await addFundingSource();
    await addFundingHistory();
    await addFundingExchange();
    await addExtraUsers();
    res.status(200).json({ message: "Database populated" });
}

// Form page options for HH's role in collaboration
export async function addHHRole() {
    const hhRoles = [
        {
            code: "option1",
            fi: "Yhteistyön koordinaattori",
            en: "Collaboration Coordinator"
        },
        {
            code: "option2",
            fi: "Kumppani tai tasaveroinen partner",
            en: "Partner"
        },
        {
            code: "option3",
            fi: "Muu",
            en: "Other"
        }
    ]

    for (let i = 0; i < hhRoles.length; i++) {

        let hhRole = await repository.findHHRoleByCode(hhRoles[i].code)
        if (hhRole) {
            hhRole.fi = hhRoles[i].fi;
            hhRole.en = hhRoles[i].en;
            await hhRole.save();
        } else {
            await repository.createHHRole(hhRoles[i]);
        }
    }
}

// Form page options for types of collaboration
export async function addCollaborationTypes() {
    const collaborationTypes = [
        {
            code: "option1",
            fi: "TKI-yhteistyö",
            en: "Research Collaboration"
        },
        {
            code: "option2",
            fi: "Koulutus/opetusyhteistyö",
            en: "Education/Teaching Collaboration"
        },
        {
            code: "option3",
            fi: "Koulutusvienti",
            en: "Export of Education"
        },
        {
            code: "option4",
            fi: "Kansainvälinen opiskelijaliikkuvuus",
            en: "International Student Mobility"
        },
        {
            code: "option5",
            fi: "Kansainvälinen henkilöstöliikkuvuus",
            en: "International Staff Mobility"
        },
        {
            code: "option6",
            fi: "Yhteistutkintoyhteistyö",
            en: "Joint Degree Collaboration"
        },
        {
            code: "option7",
            fi: "Muu",
            en: "Other"
        },
    ]

    for (let i = 0; i < collaborationTypes.length; i++) {

        let collaborationType = await repository.findCollaborationTypeByCode(collaborationTypes[i].code)
        if (collaborationType) {
            collaborationType.fi = collaborationTypes[i].fi;
            collaborationType.en = collaborationTypes[i].en;
            await collaborationType.save();
        } else {
            await repository.createCollaborationType(collaborationTypes[i]);
        }
    }
}


// Forma page options for types of consortiums
export async function addConsortiumTypes() {
    const consortiumTypes = [
        {
            code: "option1",
            fi: "Kahdenvälinen",
            en: "Bilateral"
        },
        {
            code: "option2",
            fi: "Monenkeskeinen",
            en: "Multilateral"
        },
    ]

    for (let i = 0; i < consortiumTypes.length; i++) {

        let consortiumType = await repository.findConsortiumTypeByCode(consortiumTypes[i].code)
        if (consortiumType) {
            consortiumType.fi = consortiumTypes[i].fi;
            consortiumType.en = consortiumTypes[i].en;
            await consortiumType.save();
        } else {
            await repository.createConsortiumType(consortiumTypes[i]);
        }
    }
}

// Organizations data
export async function addOrganizations() {

    for (let i = 0; i < organizations.length; i++) {
        const organizationNew = {
            countryId: null,
            code: organizations[i].code,
            fi: organizations[i].fi,
            en: organizations[i].en,
            country_code: organizations[i].country_code,
            added_manually: false,
        }
        try {
            let organization = await repository.findOrganizationByCode(organizations[i].code)

            if (organization) {
                organization.fi = organizations[i].fi;
                organization.en = organizations[i].en;
                organization.country_code = organizations[i].country_code;
                await organization.save();
            } else {
                await repository.createOrganization(organizationNew);
            }
        } catch (error) {
            console.log(error)
        }
    }

    // await addOrganizationsLimited();
}

// Limited version of adding organizations that only adds up to two per country
export const addOrganizationsLimited = async () => {
    let limit = 0;
    let countryCode = ""
    for (let i = 0; i < organizations.length; i++) {
        if (organizations[i].country_code !== countryCode) {
            countryCode = organizations[i].country_code
            limit = 0
        }

        if (limit < 2) {
            limit++;
            const organizationNew = {
                countryId: null,
                code: organizations[i].code,
                fi: organizations[i].fi,
                en: organizations[i].en,
                country_code: organizations[i].country_code,
                added_manually: false,
            }
            let organization = await repository.findOrganizationByCode(organizations[i].code)
            try {
                if (organization) {
                    // Keep the country link: createOrganization only links it for new rows.
                    const country = await repository.findCountryByCode(organizations[i].country_code);
                    organization.countryId = country ? country.id : null;
                    organization.fi = organizations[i].fi;
                    organization.en = organizations[i].en;
                    organization.country_code = organizations[i].country_code;
                    organization.added_manually = false;
                    await organization.save();
                } else {
                    organizations[i]
                    await repository.createOrganization(organizationNew);
                }
            } catch (error) {
                limit--;
                console.log(error)
            }
        }
    }

}

// Form page options for types of organizations
export async function addOrganizationType() {
    const organizationTypes = [
        {
            code: "option1",
            fi: "Yliopisto",
            en: "University"
        },
        {
            code: "option2",
            fi: "Muu tutkimuslaitos",
            en: "Other Research Institute"
        },
        {
            code: "option3",
            fi: "Yritys",
            en: "Company"
        },
        {
            code: "option4",
            fi: "Kansalaisjärjestö",
            en: "Non-Governmental Organization"
        },
        {
            code: "option5",
            fi: "Muu",
            en: "Other"
        }
    ]
    for (let i = 0; i < organizationTypes.length; i++) {

        let organizationType = await repository.findOrganizationTypeByCode(organizationTypes[i].code)
        if (organizationType) {
            organizationType.fi = organizationTypes[i].fi;
            organizationType.en = organizationTypes[i].en;
            await organizationType.save();
        } else {
            await repository.createOrganizationType(organizationTypes[i]);
        }
    }
}

// Form page options for duration choices
export async function addDuration() {
    const durations = [
        {
            code: "option1",
            fi: "0-24 kk",
            en: "0-24 months",
            lowerlimit: 0,
            upperlimit: 24
        },
        {
            code: "option2",
            fi: "24-60 kk",
            en: "24-60 months",
            lowerlimit: 24,
            upperlimit: 60
        },
        {
            code: "option3",
            fi: "yli 60 kk",
            en: "Over 60 months",
            lowerlimit: 60,
            upperlimit: null
        }
    ]
    for (let i = 0; i < durations.length; i++) {
        let duration = await repository.findDurationByCode(durations[i].code)
        if (duration) {
            duration.fi = durations[i].fi;
            duration.en = durations[i].en;
            duration.lowerlimit = durations[i].lowerlimit;
            duration.upperlimit = durations[i].upperlimit;
            await duration.save();
        } else {
            await repository.createDuration(durations[i]);
        }
    }
}

// Form page options for history of collaboration with main partnership organization
export async function addCollaborationHistory() {
    const collaborationHistories = [
        {
            code: "option1",
            fi: "Kyllä",
            en: "Yes"
        },
        {
            code: "option2",
            fi: "Ei",
            en: "No"
        }
    ]
    for (let i = 0; i < collaborationHistories.length; i++) {

        let collaborationHistory = await repository.findCollaborationHistoryByCode(collaborationHistories[i].code)
        if (collaborationHistory) {
            collaborationHistory.fi = collaborationHistories[i].fi;
            collaborationHistory.en = collaborationHistories[i].en;
            await collaborationHistory.save();
        } else {
            await repository.createCollaborationHistory(collaborationHistories[i]);
        }
    }
}

// Form page options for status of written contract for collaboration
export async function addContractInfo() {
    const contractInfos = [
        {
            code: "option1",
            fi: "Kyllä",
            en: "Yes"
        },
        {
            code: "option2",
            fi: "Ei",
            en: "No"
        }
    ]
    for (let i = 0; i < contractInfos.length; i++) {

        let contractInfo = await repository.findContractInfoByCode(contractInfos[i].code)
        if (contractInfo) {
            contractInfo.fi = contractInfos[i].fi;
            contractInfo.en = contractInfos[i].en;
            await contractInfo.save();
        } else {
            await repository.createContractInfo(contractInfos[i]);
        }
    }
}

// Form page options for assessment of ethical risks in collaboraiton
export async function addEthicsAssessment() {
    const ethicsAssessments = [
        {
            code: "option1",
            fi: "Ei missään tapauksessa",
            en: "Absolutely not"
        },
        {
            code: "option2",
            fi: "Melko varmasti ei",
            en: "Most likely not"
        },
        {
            code: "option3",
            fi: "Ehkä",
            en: "Possibly"
        },
        {
            code: "option4",
            fi: "Melko varmasti",
            en: "Very likely"
        },
        {
            code: "option5",
            fi: "Varmasti",
            en: "Definitely"
        }
    ]
    for (let i = 0; i < ethicsAssessments.length; i++) {

        let ethicsAssessment = await repository.findEthicsAssessmentByCode(ethicsAssessments[i].code)
        if (ethicsAssessment) {
            ethicsAssessment.fi = ethicsAssessments[i].fi;
            ethicsAssessment.en = ethicsAssessments[i].en;
            await ethicsAssessment.save();
        } else {
            await repository.createEthicsAssessment(ethicsAssessments[i]);
        }
    }
}


// Form page options for HH's financial liability in collaboration
export async function addLiability() {

    const liabilities = [
        {
            code: "option1",
            fi: "0-20.000",
            en: "0-20.000"
        },

        {
            code: "option2",
            fi: "20.000-50.000",
            en: "20.000-50.000"
        },

        {
            code: "option3",
            fi: "Yli 50.000",
            en: "Over 50.000"
        }

    ]
    for (let i = 0; i < liabilities.length; i++) {

        let liability = await repository.findLiabilityByCode(liabilities[i].code)
        if (liability) {
            liability.fi = liabilities[i].fi;
            liability.en = liabilities[i].en;
            await liability.save();
        } else {
            await repository.createLiability(liabilities[i]);
        }
    }
}

// Form page options for types of funding
export async function addFundingOption() {
    const fundingOptions = [
        {
            code: "option1",
            fi: "Kyllä",
            en: "Yes"
        },
        {
            code: "option2",
            fi: "Ei",
            en: "No"
        }
    ]
    for (let i = 0; i < fundingOptions.length; i++) {
        let funding = await repository.findFundingOptionByCode(fundingOptions[i].code)
        if (funding) {
            funding.fi = fundingOptions[i].fi;
            funding.en = fundingOptions[i].en;
            await funding.save();
        } else {
            await repository.createFundingOption(fundingOptions[i]);
        }
    }
}

// Form page options for history with funding organiztaion
export async function addFundingHistory() {
    const fundingHistory = [
        {
            code: "option1",
            fi: "Kyllä",
            en: "Yes"
        },
        {
            code: "option2",
            fi: "Ei",
            en: "No"
        }
    ]
    for (let i = 0; i < fundingHistory.length; i++) {
        let funding = await repository.findFundingHistoryByCode(fundingHistory[i].code)
        if (funding) {
            funding.fi = fundingHistory[i].fi;
            funding.en = fundingHistory[i].en;
            await funding.save();
        } else {
            await repository.createFundingHistory(fundingHistory[i]);
        }
    }
}

// Form page options for funding source
export async function addFundingSource() {
    const fundingSources = [
        {
            code: "option1",
            fi: "Suomalainen julkisen sektorin toimija",
            en: "Finnish public sector entity"
        },
        {
            code: "option2",
            fi: "Suomalainen säätiö tai vastaava",
            en: "Finnish foundation or equivalent"
        },
        {
            code: "option3",
            fi: "Suomalainen yritys",
            en: "Finnish corporation"
        },
        {
            code: "option4",
            fi: "Muu suomalainen rahoittaja",
            en: "Finnish source other than the above"
        },
        {
            code: "option5",
            fi: "Ulkomainen julkisen sektorin toimija",
            en: "Foreign public sector entity"
        },
        {
            code: "option6",
            fi: "Ulkomainen säätiö tai vastaava",
            en: "Foreign foundation or equivalent"
        },
        {
            code: "option7",
            fi: "Ulkomainen yritys",
            en: "Foreign corporation"
        },
        {
            code: "option8",
            fi: "Muu ulkomainen rahoittaja",
            en: "Foreign entity other than the above"
        }
    ]
    for (let i = 0; i < fundingSources.length; i++) {
        let fundingSource = await repository.findFundingSourceByCode(fundingSources[i].code)
        if (fundingSource) {
            fundingSource.fi = fundingSources[i].fi;
            fundingSource.en = fundingSources[i].en;
            await fundingSource.save();
        } else {
            await repository.createFundingSource(fundingSources[i]);
        }
    }
}

// Form page options regarding currency exchange in funding
export async function addFundingExchange() {
    const fundingExchanges = [
        {
            code: "option1",
            fi: "Euromääräinen",
            en: "In euros"
        },
        {
            code: "option2",
            fi: "Osittain euromääräinen",
            en: "Partially in euros"
        },
        {
            code: "option3",
            fi: "Muussa valuutassa kuin euroissa",
            en: "In currency other than euros"
        }
    ]
    for (let i = 0; i < fundingExchanges.length; i++) {
        let fundingExchange = await repository.findFundingExchangeByCode(fundingExchanges[i].code)
        if (fundingExchange) {
            fundingExchange.fi = fundingExchanges[i].fi;
            fundingExchange.en = fundingExchanges[i].en;
            await fundingExchange.save();
        } else {
            await repository.createFundingExchange(fundingExchanges[i]);
        }
    }
}

// Form page options for assessment of use of technology or knowledge for military purposes
export async function addDualUse() {
    const dualUses = [
        {
            code: "option1",
            fi: "Kyllä",
            en: "Yes"
        },
        {
            code: "option2",
            fi: "Ei",
            en: "No"
        },
        {
            code: "option3",
            fi: "Ei tiedossa",
            en: "Unknown"
        },
    ]

    for (let i = 0; i < dualUses.length; i++) {

        let dualUse = await repository.findDualUseByCode(dualUses[i].code)
        if (dualUse) {
            dualUse.fi = dualUses[i].fi;
            dualUse.en = dualUses[i].en;
            await dualUse.save();
        } else {
            await repository.createDualUse(dualUses[i]);
        }
    }
}

// Form page options for transfer of personal information
export async function addPersonalInformation() {
    const personalInformations = [
        {
            code: "option1",
            fi: "Kyllä",
            en: "Yes"
        },
        {
            code: "option2",
            fi: "Ei",
            en: "No"
        },
        {
            code: "option3",
            fi: "Ei tiedossa",
            en: "Unknown"
        },
    ]

    for (let i = 0; i < personalInformations.length; i++) {

        let personalInformation = await repository.findPersonalInformationByCode(personalInformations[i].code)
        if (personalInformation) {
            personalInformation.fi = personalInformations[i].fi;
            personalInformation.en = personalInformations[i].en;
            await personalInformation.save();
        } else {
            await repository.createPersonalInformation(personalInformations[i]);
        }
    }
}

// Options for report statuses
export const addReportStatuses = async () => {
    const reportStatuses = [
        {
            code: "option1",
            fi: "Suunniteltu",
            en: "Planned"
        },
        {
            code: "option2",
            fi: "Hyväksytty",
            en: "Accepted"
        },
        {
            code: "option3",
            fi: "Hylätty",
            en: "Rejected"
        },
        {
            code: "option4",
            fi: "Käynnissä",
            en: "In progress"
        },
        {
            code: "option5",
            fi: "Valmis",
            en: "Finished"
        }
    ]

    for (let i = 0; i < reportStatuses.length; i++) {

        let reportStatus = await repository.findReportStatusByCode(reportStatuses[i].code)
        if (reportStatus) {
            reportStatus.fi = reportStatuses[i].fi;
            reportStatus.en = reportStatuses[i].en;
            await reportStatus.save();
        } else {
            await repository.createReportStatus(reportStatuses[i]);
        }
    }
}