// import Sitemap, { sitemapBuilder as buildSitemap } from 'react-router-sitemap';

require('babel-register')({
  presets: ['es2015', 'react'],
})

const Sitemap = require('../').default

function generateSitemap() {
  return new Sitemap(['/annuaire'])
    .build('https://www.qanoune.com')
    .save('./public/sitemap.xml')
}

generateSitemap()
