import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Blogrightsidebar from 'src/Pages/Blog/BlogForm/BlogRightSidebar';
import CommentForm from 'src/Pages/Blog/CommentForm/CommentForm';
import ServiceData from '../Service/ServiceData';
import BlogItem from './BlogItem';
import Comment from './Comment';

const AdminView = ({ account }) => {
  if (account.profession) {
    return (
      <IsProfessional
        id={account.id}
        firstName={account.firstName}
        lastName={account.lastName}
        profession={account.profession}
        description={account.description}
        avatar={account.avatar}
      />
    );
  } else {
   return (<IsAdmin
      firstName={account.firstName}
      lastName={account.lastName}
      description={account.description}
      avatar={account.avatar}
    />);
  }
};

const IsAdmin = ({ firstName, lastName, description, avatar }) => {
  return (
    <div className="media post_author mt_60">
      <img
        className="rounded-circle"
        src={require('src/img/portrait-placeholder.jpg')}
        width="75"
        alt="placeholder"
      />
      <div className="media-body">
        <h5 className="f_p t_color3 f_size_18 f_500">
          {`${firstName} ${lastName}`}
        </h5>
        <h6 className="f_p f_size_15 f_400 mb_20">Administrateur</h6>
        <p>{description}</p>
      </div>
    </div>
  );
};
const IsProfessional = ({
  id,
  firstName,
  lastName,
  description,
  profession,
  avatar
}) => {
  return (
    <div className="media post_author mt_60">
      <Link to={`/Account/${id}`}>
        <img
          className="rounded-circle"
          src={require('src/img/portrait-placeholder.jpg')}
          width="75"
          alt="placeholder"
        />
        <div className="media-body">
          <h5 className="f_p t_color3 f_size_18 f_500">
            {firstName}
            {lastName}
          </h5>
          <h6 className="f_p f_size_15 f_400 mb_20">{profession}</h6>
          <p>{description}</p>
        </div>
      </Link>
    </div>
  );
};

export default AdminView;
