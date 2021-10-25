import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { mapStateToProps, mapDispatchToProps } from 'src/Pages/Home/mapToProps';
import { Formik } from 'formik';
import countries from 'src/utils/countries';
import professions from 'src/utils/professions';
// import Reveal from 'react-reveal/Reveal/';
// import qanouneData from 'src/utils/qanouneData';

const SearchDirectory = ({ handleSearchFilter, filter, loading }) => {
  const countryOptions = countries.getAllCountries();
  const professionOptions = professions.getAllProfessions();
  const [regionsCodes, setRegionsCodes] = React.useState([]);
  const [disabledRegion, setDisabledRegion] = React.useState(true);
  const [skills, setSkills] = React.useState([]);
  const [disableSkill, setDisableSkill] = React.useState(true);

  const handleSetRegion = (code) => {
    if(code && code !== 'all'){
      const regions = countries.getRegionsByCountry(code);
      setRegionsCodes(regions);
      // formRef.current.setFieldValue('address.regionCode', regions[0].shortCode);
      setDisabledRegion(false);
    }else{
      setRegionsCodes([]);
      setDisabledRegion(true);
    }
  };
  const handleSetSkill = skillName => {
    if (skillName && skillName !== 'all') {
      const skills = professions.getSkillsByProfession(skillName);
      setSkills(skills);
      skills.length ? setDisableSkill(false) : setDisableSkill(true);
    } else {
      setSkills([]);
      setDisableSkill(true)
    }
  };

  useEffect(() => {
    if(filter.countryCode){
      handleSetRegion(filter.countryCode);
    }
    if(filter.profession){
      handleSetSkill(filter.profession);
    }
  }, [filter]);

  // const professions = qanouneData.professions;
  const searchInitialValue = {
    country: '',
    region: '',
    profession: '',
    skill: '',
    ...filter,
  };

  return (
    <section className="directory_area">
      <div className="text-center">
        <div className="breadcrumb_content text-center">
          <Formik
            initialValues={searchInitialValue}
            // validationSchema={validationSchema}
            onSubmit={values => {
              handleSearchFilter(values);
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldValue
            }) => (
              <form
                onSubmit={handleSubmit}
                className="row search_form text-center"
              >
                <div className=" form-group">
                  <select
                    type="text"
                    className="form-control select-css"
                    id="profession"
                    name="profession"
                    defaultValue=""
                    onChange={e => {
                      handleSetSkill(e.target.value);
                      handleChange(e);
                    }}
                    onBlur={handleBlur}
                    value={values.profession}
                  >
                    <option value="" disabled>
                      Profession
                    </option>
                    <option value="all">Toutes</option>
                    {professionOptions.map((profession, key) => (
                      <option value={profession.name} key={key}>
                        {profession.name === 'Comptable'
                          ? 'E-Comptable'
                          : profession.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className=" form-group">
                  <select
                    type="text"
                    className="form-control select-css"
                    id="skill"
                    name="skill"
                    defaultValue=""
                    disabled={disableSkill}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.skill}
                  >
                    <option value="" disabled>
                      Compétence
                    </option>
                    <option value="all">Toutes</option>
                    {skills && skills.length
                      ? skills.map((skill, key) => (
                          <option key={key} value={skill.name}>
                            {skill.displayName}
                          </option>
                        ))
                      : ''}
                  </select>
                </div>
                <div className=" form-group">
                  <select
                    type="text"
                    className="form-control select-css"
                    id="countryCode"
                    defaultValue=""
                    name="countryCode"
                    onChange={e => {
                      handleSetRegion(e.target.value);
                      handleChange(e);
                    }}
                    onBlur={handleBlur}
                    value={values.countryCode}
                  >
                    <option value="" disabled>
                      Pays
                    </option>
                    <option value="all">Tout</option>
                    <option disabled />
                    {countryOptions.map(country => (
                      <option key={country.shortCode} value={country.shortCode}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className=" form-group">
                  <select
                    type="text"
                    className="form-control select-css"
                    id="regionCode"
                    name="regionCode"
                    disabled={disabledRegion}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.regionCode}
                  >
                    <option value="" disabled>
                      Ville
                    </option>
                    <option value="all">Toutes</option>
                    <option disabled />
                    {regionsCodes.map(region => (
                      <option key={region.shortCode} value={region.shortCode}>
                        {region.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="btn-small-flex">
                  <button
                    type="submit"
                    className="btn_search"
                    data-wow-delay="0.7s"
                  >
                    <i className="fa fa-search"></i>
                  </button>
                </div>
              </form>
            )}
          </Formik>
        </div>
      </div>
    </section>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(SearchDirectory);
