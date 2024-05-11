import React from'react';

import { Skill } from '@/api/models/skill';

interface Props {
    skills: Skill[];
}

const SkillList = ({ skills }: Props) => {
  return (
    <ul className='account_skills'>
      {skills && skills.length
      ? skills.map((skill, index) => <li key={index}> {skill.displayName} </li>)
      : ''}
    </ul>
  ) 
}

export default SkillList;
