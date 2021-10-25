import React from 'react';
import Cards from 'react-credit-cards';
import 'react-credit-cards/es/styles-compiled.css';

export default class DisplayCard extends React.Component {
  render() {
    const { cardInfos = {} } = this.props;
    console.log('cardInfos ----> ', cardInfos);
    const { cvc, expiry, focus, name, number } = cardInfos;

    return (
      <div id='PaymentForm' style={{ maxHeight: '10px', maxWidth: '15px' }}>
        {/* <Cards
          cvc={cvc}
          expiry={expiry}
          focus={focus}
          name={name}
          number={number}
        /> */}
        <Cards
          cvc={''}
          expiry={'04/04/2024'}
          focus={true}
          name={cardInfos.billing_details.name}
          number={`${cardInfos.card.last4}`}
        />
      </div>
    );
  }
}
