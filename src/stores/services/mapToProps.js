import {
  fetchClientPlansStart,
  createClientSuccess,
  createClientFailed,
} from './actions'

export const mapStateToProps = (state) => {
  return {
    clientPlans: state.services.plans,
    client: state.services.client,
    loading: state.services.loading,
    createClientStatus: state.services.createClientStatus,
  }
}

export const mapDispatchToProps = (dispatch) => {
  return {
    onFetchClientPlans: (filter) => dispatch(fetchClientPlansStart(filter)),
    onCreateClient: (client, error) =>
      client
        ? dispatch(createClientSuccess(client))
        : dispatch(createClientFailed(error)),
  }
}
