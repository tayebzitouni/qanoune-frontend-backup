import React from 'react';

const Personal = props => {
  let { profile, skills, description } = props;
  return (
    <>
      <div className="info_head">
        <i className="ti-briefcase"></i>
        <h6 className="f_p f_600 f_size_18 t_color3">
          Informations Professionnelles
        </h6>
      </div>
      <div className="row">
        <div className="col-md-6 info_item">
          <p>Profile</p>
          <h6>{profile} </h6>
        </div>
        <div className="col-md-12 info_item">
          <p>Compétences</p>
          <ul className="account_skills margin_skill">
            {skills.map((skill, index) => (
              <li key={index}>{skill.displayName}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};
export default Personal;
