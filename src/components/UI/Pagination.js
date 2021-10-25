import React from 'react';

const Pagination = () => {

  return (
    <div className="pagination text-center">
      <ul className="list-unstyled page-numbers shop_page_number text-left mt_30">
        <li>
          <a className="next page-numbers" href=".#">
            <i className="ti-arrow-left"></i>
          </a>
        </li>
        <li>
          <span aria-current="page" className="page-numbers current">
            1
          </span>
        </li>
        <li>
          <a className="page-numbers" href=".#">
            2
          </a>
        </li>
        <li>
          <a className="next page-numbers" href=".#">
            <i className="ti-arrow-right"></i>
          </a>
        </li>
      </ul>
    </div>
  );
};
export default Pagination;
