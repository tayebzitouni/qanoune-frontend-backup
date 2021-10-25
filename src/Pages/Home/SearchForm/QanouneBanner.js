import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import {
  mapStateToProps,
  mapDispatchToProps
} from 'src/Pages/Directory/mapToProps';
import { useHistory } from 'react-router-dom';

import Reveal from 'react-reveal';
import countries from 'src/utils/countries';
import professions from 'src/utils/professions';
import qanouneData from 'src/utils/qanouneData';
import { Formik } from 'formik';
import TextLoop from 'react-text-loop';

const QanouneBanner = ({ onFetchSkills, loading }) => {
  const countryOptions = countries.getAllCountries();
  const professionOptions = professions.getAllProfessions();
  const [regionsCodes, setRegionsCodes] = React.useState([]);
  const [disabledRegion, setDisabledRegion] = React.useState(true);
  const [skills, setSkills] = React.useState([]);
  const [disableSkill, setDisableSkill] = React.useState(true);

  const setRegion = event => {
    const regions = countries.getRegionsByCountry(event.target.value);
    setRegionsCodes(regions);
    setDisabledRegion(false);
  };
  const setSkill = event => {
    const skills = professions.getSkillsByProfession(event.target.value);
    setSkills(skills);
    skills.length ? setDisableSkill(false) : setDisableSkill(true);
  };

  // useEffect(() => {
  //   onFetchSkills();
  // }, [onFetchSkills]);

  const [homeFilter, setHomeFilter] = React.useState({
    countryCode: '',
    regionCode: '',
    profession: '',
    skill: ''
  });

  let history = useHistory();

  const handleSearch = data => {
    setHomeFilter({
      ...homeFilter,
      ...data
    });

    history.push({
      pathname: '/Annuaire',
      state: { homeFilter: data, test: 'hello' }
    });

    // return <Redirect to="/Annuaire" homeFilter={homeFilter} push={true} />;
  };

  const searchInitialValue = {
    countryCode: '',
    region: '',
    profession: '',
    skill: ''
  };

  return (
    <section className="hosting_banner_area">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="hosting_content">
              <Reveal down>
                <h1 className="text-white f_500 f_size_50">
                  Cabinet Digital{' '}
                  <span className="pink_header_underline"> Euro-Maghreb </span>
                </h1>
                <h2 className="wow fadeInUp mb-3" data-wow-delay="0.3s">
                  Trouvez en ligne{' '}
                  <TextLoop className="text-orange">
                    <span>Avocat</span>
                    <span>Huissier</span>
                    <span>Notaire</span>
                    <span>E-Comptable</span>
                  </TextLoop>{' '}
                  dont vous avez besoin
                </h2>
                {/* <h2 className="wow fadeInUp wordCarousel" data-wow-delay="0.3s">
                  Trouvez en ligne l’avocat{' '}
                  <div>
                    <ul className="flip4">
                      <li>Huissier</li>
                      <li>Avocat</li>
                      <li>Notaire</li>
                      <li>E-Comptable</li>
                    </ul>
                  </div>
                  dont vous avez besoin
                </h2> */}
              </Reveal>
              <Reveal up>
                <div>
                  <Formik
                    initialValues={searchInitialValue}
                    // validationSchema={validationSchema}
                    onSubmit={values => {
                      handleSearch(values);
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
                        className="search-box mt-4 mb-4"
                      >
                        <select
                          type="text"
                          className="select-css"
                          id="countryCode"
                          name="countryCode"
                          onChange={e => {
                            setRegion(e);
                            handleChange(e);
                          }}
                          onBlur={handleBlur}
                          value={values.countryCode}
                        >
                          <option value="" disabled>
                            Pays
                          </option>
                          <option disabled />
                          {countryOptions.map(country => (
                            <option
                              key={country.shortCode}
                              value={country.shortCode}
                            >
                              {country.name}
                            </option>
                          ))}
                        </select>
                        <select
                          type="text"
                          className="select-css"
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
                          <option disabled />
                          {regionsCodes.map(region => (
                            <option
                              key={region.shortCode}
                              value={region.shortCode}
                            >
                              {region.name}
                            </option>
                          ))}
                        </select>
                        <select
                          className="select-css"
                          id="profession"
                          name="profession"
                          onChange={e => {
                            setSkill(e);
                            handleChange(e);
                          }}
                          onBlur={handleBlur}
                          value={values.profession}
                        >
                          <option disabled value="">
                            Profession
                          </option>
                          {professionOptions.map((prof, index) => (
                            <option value={prof.name} key={index}>
                              {prof.name === 'Comptable'
                                ? 'E-Comptable'
                                : prof.name}
                            </option>
                          ))}
                        </select>

                        <select
                          type="text"
                          className="select-css"
                          id="skill"
                          name="skill"
                          disabled={disableSkill}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          value={values.skill}
                        >
                          <option value="" disabled>
                            Compétence
                          </option>
                          {skills && skills.length
                            ? skills.map((skill, key) => (
                                <option key={key} value={skill.name}>
                                  {skill.displayName}
                                </option>
                              ))
                            : ''}
                        </select>

                        <button type="submit" className="btn_search">
                          <i className="fa fa-search"></i>
                        </button>
                      </form>
                    )}
                  </Formik>
                </div>
                <p
                  className="wow fadeInUp text-white mt-2 f_300 opacity_50"
                  data-wow-delay="0.5s"
                >
                  * C’est simple, gratuit et sans inscription
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(QanouneBanner);
