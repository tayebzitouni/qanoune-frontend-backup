import {
  fetchAccountsStart,
  getAccountStart,
  fetchCountriesStart,
  incrementPhoneClickStart,
  incrementVisitStart,
  setFilters,
} from './actions'

export const mapStateToProps = (state, ownProps) => ({
  classes: ownProps.classes,
  filters: state.directory.filters,
  countries: state.directory.countries,
  account: state.directory.account,
  accounts: state.directory.accounts,
  totalAccounts: state.directory.totalAccounts,
  loading: state.directory.loading,
})

export const mapDispatchToProps = (dispatch, ownProps) => ({
  onFiltersSet: () => {
    return ownProps.onFiltersSet ? ownProps.onFiltersSet() : null
  },
  setFilters: (filter) => dispatch(setFilters(filter)),
  fetchAccounts: (filter) => dispatch(fetchAccountsStart(filter)),
  getAccount: (id) => dispatch(getAccountStart(id)),
  fetchCountries: () => dispatch(fetchCountriesStart()),
  incrementPhoneClick: (id) => dispatch(incrementPhoneClickStart(id)),
  incrementVisit: (id) => dispatch(incrementVisitStart(id)),
})
