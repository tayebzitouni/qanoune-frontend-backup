import {
  fetchAccountsStart,
  getAccountStart,
  fetchSkillsStart,
  incrementPhoneClickStart,
  incrementVisitStart
} from './actions';

export const mapStateToProps = (state) => {
  return {
    skills: state.account.skills,
    account: state.account.account,
    accounts: state.account.accounts,
    totalAccounts: state.account.totalAccounts,
    loading: state.account.loading
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    onFetchAccounts: (filter) => dispatch(fetchAccountsStart(filter)),
    onGetAccount: (id) => dispatch(getAccountStart(id)),
    onFetchSkills: () => dispatch(fetchSkillsStart()),
    onIncrementPhoneClick: (id) => dispatch(incrementPhoneClickStart(id)),
    onIncrementVisit: (id) => dispatch(incrementVisitStart(id))
  };
};
