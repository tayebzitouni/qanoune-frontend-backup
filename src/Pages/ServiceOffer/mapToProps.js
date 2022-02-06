import {
  fetchClientPlansStart,
  createClientSuccess,
  createClientFailed
} from './actions';

export const mapStateToProps = (state) => {
  return {
    clientPlans: state.serviceOffer.plans,
    client: state.serviceOffer.client,
    loading: state.serviceOffer.loading,
    createClientStatus: state.serviceOffer.createClientStatus
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    onFetchClientPlans: (filter) => dispatch(fetchClientPlansStart(filter)),
    onCreateClient: (client, error) =>
      !!client
        ? dispatch(createClientSuccess(client))
        : dispatch(createClientFailed(error))
  };
};
