// import Sitemap, { sitemapBuilder as buildSitemap } from 'react-router-sitemap';


require('babel-register')({
  presets: ['es2015', 'react']
});

// const router = require('./App').default;
const Sitemap = require('../').default;

function generateSitemap() {
  return new Sitemap(['/annuaire'])
    .build('https://www.qanoune.com')
    .save('./public/sitemap.xml');
}

generateSitemap();


// const sitemap = new Sitemap((<Route path="/" />))
//   .build('http://qanoune.com')
//   .save('./sitemap.xml');;



// const paths = ['/', 'home', '/Annuaire'];
// const hostname = 'http://qanoune.com';
// const sitemap = buildSitemap(hostname, paths);


    
// const sitemap = (
//   new Sitemap(<Route path='/home' />)
//     .build('http://qanoune.com')
//     .save("./sitemap.xml");
// );