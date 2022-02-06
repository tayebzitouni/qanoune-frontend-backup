import {
  fetchHomeArticlesStart,
  fetchSkillsStart,
  sendServiceRequestStart
} from './actions';

export const mapStateToProps = (state) => {
  return {
    skills: state.home.skills,
    homeArticles: state.home.homeArticles,
    loading: state.home.loading,
    serviceRequestStatus: state.home.serviceRequestStatus
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    onFetchHomeArticles: () => dispatch(fetchHomeArticlesStart()),
    onFetchSkills: () => dispatch(fetchSkillsStart()),
    onSendServiceRequest: (serviceRequest) =>
      dispatch(sendServiceRequestStart(serviceRequest))
  };
};
