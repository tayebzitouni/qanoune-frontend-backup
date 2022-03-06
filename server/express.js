const path = require('path')
const PORT = process.env.PORT || 8080
const express = require('express')
const prerender = require('prerender-node')
const app = express()

app.use(
  prerender
    // .set('prerenderServiceUrl', 'http://localhost:3000/')
    .set('prerenderToken', 'Od9j7U6qiSebaLRsAg25')
    .set('beforeRender', function (req, done) {
      // do whatever you need to do
      console.log('Called')
      done()
    })
    .set('afterRender', function (err, req, prerender_res) {
      console.log('URL: ', req.url)
    }),
)

app.use(express.static(path.resolve(__dirname, '..', 'build')))
app.use((_req, res, _next) => {
  res.sendFile(path.join(__dirname, '..', 'build', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`SSR running on port ${PORT}`)
})
