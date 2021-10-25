import React, { Component } from 'react';
import { FaCalendarCheck, FaClock } from 'react-icons/fa';
import { IoPricetag } from 'react-icons/io5';
import { RiShareFill } from 'react-icons/ri';
import { openPopupWidget, CalendlyEventListener } from 'react-calendly';

const WebinarSinglePage = props => {
  let {
    id,
    key,
    image,
    title,
    subtitle,
    description,
    publishedAt,
    authorName,
    authorAvatar,
    country,
    className,
    setPostId,
    price,
    calendlyEvent,
    videoUrl,
    startAt,
    endAt
  } = props;

  const onEventScheduled = event => {
    // console.log('========>event', event);
    // console.log('========>event.data', event.data);
    console.log('========>event.data.payload.event', event.data.payload.event);
  };

  const handleCalendlyEvent = async calendlyUrl => {
    openPopupWidget({
      url: calendlyUrl,
      utm: {
        utmCampaign: 'Spring Sale 2019',
        utmContent: 'Shoe and Shirts',
        utmMedium: 'Ad',
        utmSource: 'Facebook',
        utmTerm: 'Spring'
      },
      prefill: {
        customAnswers: {}
      },
      pageSettings: {
        backgroundColor: 'ffffff',
        hideEventTypeDetails: true,
        hideLandingPageDetails: true,
        primaryColor: '070f8b',
        textColor: '4d5055'
      }
    });
  };

  const options = {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };

  const startDate = new Date(startAt).toLocaleDateString('fr-FR', options);
  const endDate = new Date(endAt).toLocaleDateString('fr-FR', options);
  const startTime = new Date(startAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });
  const endTime = new Date(endAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const startDateOnly = new Date(startAt).setHours(0, 0, 0, 0);
  const endDateOnly = new Date(endAt).setHours(0, 0, 0, 0);

  let webinarDate;
  if (startDateOnly === endDateOnly) {
    webinarDate = startDate || endDate;
  } else {
    webinarDate = ` ${startDate} - ${endDate}`;
  }

  let buttonTitle;
  if (Date.parse(endAt) < Date.parse(new Date())) {
    buttonTitle = 'Replay ';
  } else {
    buttonTitle = 'Je Participe';
  }

  const handleReservationClick = async (calendlyUrl, videoUrl) => {
    if (calendlyUrl && Date.parse(endAt) > Date.parse(new Date())) {
      await handleCalendlyEvent(calendlyUrl);
    } else {
      window.open(videoUrl);
    }
  };

  let descriptionEncoded = description.replaceAll(`&quot;&quot;`, `'`);
  descriptionEncoded = descriptionEncoded.replaceAll('&quot;', `'`);

  return (
    <div className={className} key={id}>
      <div className="webinar_item">
        {country && country != 'ALL' ? (
          <div className="blog_flag">
            <img src={require(`src/img/flags/${country}.png`)} alt="blog" />
          </div>
        ) : (
          ''
        )}

        <div className="cover single">
          {image ? (
            <img src={image} alt={title} />
          ) : (
            <img src="https://dummyimage.com/640x500/eee/aaa" alt={title} />
          )}
        </div>

        <div className="h_blog_content">
          <h3>{title}</h3>
          {/* <p>{description}</p> */}
          <p
            dangerouslySetInnerHTML={{
              __html: descriptionEncoded
            }}
          />

          <div className="devider"></div>

          <div className="content_side">
            <div className="left_side">
              <div className="details">
                <div className="date">
                  <FaCalendarCheck />
                  {webinarDate}
                </div>
                <div className="heure">
                  <FaClock />
                  {/* 16:00 - 17:00 GMT */}
                  {`${startTime} - ${endTime} GMT`}
                </div>
                <div className="heure">
                  <IoPricetag />
                  {price > 0 ? `${price} €` : 'Gratuit'}
                </div>
              </div>
            </div>
            <div className="right_side">
              <img
                src={require('../../img/avatar/placeholder_femme.png')}
                className="avatar"
                alt="qanoune avatar"
                width="100"
              />
              <div className="name">MAYA</div>
              <div className="job">Chargée de communication</div>
            </div>
          </div>
          <div className="bottom_side">
            <button
              className="btn btn_three pr_50 pl_50"
              onClick={() => handleReservationClick(calendlyEvent, videoUrl)}
            >
              {buttonTitle}
            </button>
            <a
              className="btn btn_cirlce"
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${window.location.href}`}
            >
              <RiShareFill />
            </a>
          </div>
        </div>
      </div>
      <CalendlyEventListener onEventScheduled={e => onEventScheduled(e)} />
    </div>
  );
};
export default WebinarSinglePage;
