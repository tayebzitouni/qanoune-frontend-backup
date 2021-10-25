import data from './countryRegionData';


function getAllCountries(){
   const countries = data.map((country) => {
       return {
        'name': country.countryName,
        'shortCode': country.countryShortCode,
       }
   });
   return countries;
}
function getCountry(countryShortCode){
    const country = data.find(c => c.countryShortCode===countryShortCode);
    if(!country){
       return { countryName: undefined}
    }
    return country;
 }

 function getRegion(countryShortCode, regionShortCode){
    const country = data.find(c => c.countryShortCode===countryShortCode );
    let regionCode = regionShortCode;
    let region = country?.regions.find(r => r.shortCode===regionCode);
    if(!region){
      regionCode= regionCode.padStart(2, regionCode/10<1 ? '0' : '');
      region = country?.regions.find(r => r.shortCode===regionCode);
      if(!region){
         return {name: undefined}
      }
    }
    return region;
   }


function getRegionsByCountry(countryShortCode){
    const country = data.find(c => c.countryShortCode===countryShortCode);
    return country?.regions;
 }

 export default {
    getAllCountries,
    getCountry,
    getRegion,
    getRegionsByCountry
 }