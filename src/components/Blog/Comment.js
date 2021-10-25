import React, {useEffect} from 'react';

const Comment = ({comment}) => {
  const commentDate = new Date(comment.createdAt).toLocaleDateString('fr-FR', {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  return comment ? (
    <ul className="comment-box list-unstyled mb-0">
      <li className="post_comment">
        <div className="media post_author mt_60">
          <div className="media-left">
            <img
              className="rounded-circle"
              src={require('src/img/portrait-placeholder.jpg')}
              width="75"
              alt=""
            />
          </div>
          <div className="media-body">
            <h5 className="f_p t_color3 f_size_18 f_500">
              {`${comment.firstName} ${comment.lastName} `}
            </h5>
            <h6 className="f_p f_size_15 f_400 mb_20">{commentDate}</h6>
            <p>{comment.message}</p>
          </div>
        </div>
      </li>
    </ul>
  ) : (
    'Chargement...'
  ); 
};
export default Comment;