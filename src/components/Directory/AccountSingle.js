import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import {
  mapStateToProps,
  mapDispatchToProps
} from 'src/Pages/Directory/mapToProps';
import { useParams } from 'react-router-dom';
import Personal from './Profile/Personal';
import Address from './Profile/Address';
import Avatar from './Profile/Avatar';
import Professional from './Profile/Professional';
import Description from './Profile/Description';
import Preloader from '../UI/Preloader';

const AccountSingle = ({
  onGetAccount,
  onIncrementPhoneClick,
  onIncrementVisit,
  account,
  loading
}) => {
  const { id } = useParams();

  document.title = account
    ? account.lastName + ' ' + account.firstName
    : 'Annuaires Professionnel';

  useEffect(() => {
    onIncrementVisit(id);
    onGetAccount(id);
  }, [onGetAccount]);

  return account ? (
    <section className="service_details_area sec_pad">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 pr_30">
            <Avatar
              avatar={account.imageUrl}
              fullName={account.lastName + ' ' + account.firstName}
              profile={account.profession}
              country={account.addresses[0].countryCode}
            />
            {account.description ? (
              <Description description={account.description} />
            ) : (
              ''
            )}
          </div>
          <div className="col-lg-8">
            <div className="job_info account_info">
              <div className="sec_title">
                <Personal
                  fullName={account.lastName + ' ' + account.firstName}
                  phone={account.phone}
                  email={account.email}
                  accountId={account.id}
                  onIncrementPhoneClick={onIncrementPhoneClick}
                />
                <Address
                  country={account.addresses[0].countryCode}
                  region={account.addresses[0].regionCode}
                  city={account.addresses[0].street}
                  zipcode={account.addresses[0].zipcode}
                />
                <Professional
                  profile={account.profession}
                  skills={account.skills}
                  description={account.description}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  ) : (
    <Preloader />
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(AccountSingle);
