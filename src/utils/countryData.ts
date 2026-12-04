import repository from "../data/repository/repository";
import { countries } from "./countries";

// Helper function for populating database with Country data
export async function addCountryData() {
    
    for (let i = 0; i < countries.length; i++) {
        
        let country = await repository.findCountryByCode(countries[i].code);
        if (country) {
            country.en = countries[i].en;
            country.fi = countries[i].fi;
            country.dataYear = countries[i].dataYear;
            country.corruption = countries[i].corruption;
            country.security = countries[i].security;
            country.academicFreedom = countries[i].academicFreedom;
            country.politicalStability = countries[i].politicalStability;
            country.development = countries[i].development;
            country.gdpr = countries[i].gdpr;
            country.sanctions = countries[i].sanctions;
            country.ruleOfLaw = countries[i].ruleOfLaw;
            await country.save();
        } else {
            await repository.createCountry(countries[i]);
        }
    }
}