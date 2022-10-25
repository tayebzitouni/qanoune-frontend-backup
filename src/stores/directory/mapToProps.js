import {
  fetchAccountsStart,
  getAccountStart,
  fetchCountriesStart,
  fetchProfessionsStart,
  incrementPhoneClickStart,
  incrementVisitStart,
  setFilters,
} from './actions'

export const mapStateToProps = (state, ownProps) => ({
  classes: ownProps.classes,
  filters: state.directory.filters,
  countries: state.directory.countries,
  cities: state.directory.cities,
  professions: state.directory.professions,
  skills: state.directory.skills,
  account: state.directory.account,
  accounts: state.directory.accounts,
  totalAccounts: state.directory.totalAccounts,
  loading: state.directory.loading,
  pid: ownProps.pid,
})

export const mapDispatchToProps = (dispatch, ownProps) => ({
  onFiltersSet: () => {
    return ownProps.onFiltersSet ? ownProps.onFiltersSet() : null
  },
  setFilters: (filter) => dispatch(setFilters(filter)),
  fetchAccounts: (filter) => dispatch(fetchAccountsStart(filter)),
  getAccount: (id) => dispatch(getAccountStart(id)),
  fetchCountries: () => dispatch(fetchCountriesStart()),
  fetchProfessions: () => dispatch(fetchProfessionsStart()),
  incrementPhoneClick: (id) => dispatch(incrementPhoneClickStart(id)),
  incrementVisit: (id) => dispatch(incrementVisitStart(id)),
})
