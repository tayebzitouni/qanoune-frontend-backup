import {
  FETCH_HOME_ARTICLES_START,
  FETCH_HOME_ARTICLES_SUCCESS,
  FETCH_HOME_ARTICLES_FAILED,
  FETCH_SKILLS_START,
  FETCH_SKILLS_SUCCESS,
  FETCH_SKILLS_FAILED,
  SEND_SERVICE_REQUEST_START,
  SEND_SERVICE_REQUEST_SUCCESS,
  SEND_SERVICE_REQUEST_FAILED,
} from './constants';

// Fetch Home Articles
export function fetchHomeArticlesStart(pagination) {
  return {
    type: FETCH_HOME_ARTICLES_START,
    pagination
  };
}
export function fetchHomeArticlesSuccess(articles) {
  return {
    type: FETCH_HOME_ARTICLES_SUCCESS,
    homeArticles: articles
  };
}
export function fetchHomeArticlesFailed() {
  return {
    type: FETCH_HOME_ARTICLES_FAILED
  };
}

// fetch skills list
export function fetchSkillsStart() {
  return {
    type: FETCH_SKILLS_START,
  };
}
export function fetchSkillsSuccess(skills) {
  return {
    type: FETCH_SKILLS_SUCCESS,
    skills: skills,
  };
}
export function fetchSkillsFailed() {
  return {
    type: FETCH_SKILLS_FAILED
  };
}

// send serviceRequest 
export function sendServiceRequestStart(serviceRequest) {
  return {
    type: SEND_SERVICE_REQUEST_START,
    serviceRequest
  };
}
export function sendServiceRequestSuccess(serviceRequest) {
  return {
    type: SEND_SERVICE_REQUEST_SUCCESS,
    serviceRequest
  };
}
export function sendServiceRequestFailed() {
  return {
    type: SEND_SERVICE_REQUEST_FAILED
  };
}