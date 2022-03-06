const SkillList = ({ skills }) => (
  <>
    <ul className='account_skills'>
      {skills && skills.length
        ? skills.map((skill, index) => (
            <li key={index}> {skill.displayName} </li>
          ))
        : ''}
    </ul>
  </>
)

export default SkillList
