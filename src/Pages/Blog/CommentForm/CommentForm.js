import { Formik } from 'formik';
import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import ResetForm from 'src/Pages/Auth/ResetPassword/ResetForm';
import { mapStateToProps, mapDispatchToProps } from 'src/Pages/Blog/mapToProps';
import validationSchema from './validationSchema';

const CommentForm = ({ blogId, onAddComment, loading }) => {
  // const myRef = useRef(null);

  const handleAddComment = data => {
    onAddComment(data);
  };

  const commentInitialValue = {
    articleId: blogId,
    firstName: '',
    lastName: '',
    email: '',
    message: '',
    // firstName: 'test name',
    // lastName: 'test',
    // email: 'test@gmail.com',
    // message: 'Lorem ipsum dolor...'
  };

  return (
    <div>
      <Formik
        initialValues={commentInitialValue}
        validationSchema={validationSchema}
        onSubmit={values => {
          handleAddComment(values);
          ResetForm()
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleBlur,
          handleSubmit,
          setFieldValue
        }) => (
          <form onSubmit={handleSubmit} className="get_quote_form row">
            <input
              type="hidden"
              className="form-control"
              name="articleId"
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.articleId}
            />
            <div className="col-md-6 form-group">
              <input
                type="text"
                className="form-control"
                name="firstName"
                placeholder="Pénom"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.firstName}
              />
              {errors.firstName && touched.firstName ? (
                <div className="error_msg_input">{errors.firstName}</div>
              ) : null}
            </div>
            <div className="col-md-6 form-group">
              <input
                type="text"
                className="form-control"
                name="lastName"
                placeholder="Nom"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.lastName}
              />
              {errors.lastName && touched.lastName ? (
                <div className="error_msg_input">{errors.lastName}</div>
              ) : null}
            </div>
            <div className="col-md-12 form-group">
              <input
                type="email"
                className="form-control"
                name="email"
                placeholder="Email"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.email}
              />
              {errors.email && touched.email ? (
                <div className="error_msg_input">{errors.email}</div>
              ) : null}
            </div>
            <div className="col-md-12 form-group">
              <textarea
                className="form-control message"
                name="message"
                placeholder="Message..."
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.message}
              ></textarea>
              {errors.message && touched.message ? (
                <div className="error_msg_input">{errors.message}</div>
              ) : null}
            </div>
            <div className="col-md-12 text-right">
              <button
                className="btn btn_four btn_hover f_size_15 f_500"
                type="submit"
              >
                Commenter
              </button>
            </div>
          </form>
        )}
      </Formik>
    </div>
  );
};

// export default CommentForm;
export default connect(mapStateToProps, mapDispatchToProps)(CommentForm);
