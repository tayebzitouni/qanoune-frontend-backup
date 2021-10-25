import data from './professionSkillsData';


function getAllProfessions(){
   const professions = data.map((profession) => {
       return {
        'name': profession.professionName,
       }
   });
   return professions;
}
function getProfession(professionName){
    const profession = data.find(c => c.professionName===professionName);
    if(!profession){
       return { professionName: undefined}
    }
    return profession;
 }

 function getSkill(professionName, skillName){
    const profession = data.find(c => c.professionName===professionName );
    let skillCode = skillName;
    let skill = profession.skills.find(r => r.shortCode===skillCode);
    if(!skill){
      skillCode= skillCode.padStart(2, skillCode/10<1 ? '0' : '');
      skill = profession.skills.find(r => r.shortCode===skillCode);
      if(!skill){
         return {name: undefined}
      }
    }
    return skill;
   }


function getSkillsByProfession(professionName){
    const profession = data.find(c => c.professionName===professionName);
    return profession.skills;
 }

 export default {
    getAllProfessions,
    getProfession,
    getSkill,
    getSkillsByProfession
 }