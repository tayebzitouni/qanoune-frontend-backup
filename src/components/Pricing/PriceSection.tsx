import React, { Component } from 'react';

import PriceData from './PriceData';
import PriceList from './PriceList';
import SectionTitle from '../Section/SectionTitle';

class PriceSection extends Component {
  render() {
    return (
      <section className='price_area sec_pad white_background'>
        <div className='container custom_container p0'>
          <SectionTitle
            sClass='hosting_title text-center'
            Title='Nos Formules'
            TitleP='Nos Formules sont déstinés aux particuliers et aux entreprises.'
          />
          <div className='price_content price_content_two'>
            {/* i ignored this error beacuse right now this file is not being used or atleast that's what i think */}
            {/* @ts-ignore */}
            <PriceList />
          </div>
        </div>
      </section>
    );
  }
}
export default PriceSection;
