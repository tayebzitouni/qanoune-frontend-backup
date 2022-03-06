const path = require('path')
const PORT = process.env.PORT || 8080
const express = require('express')
const prerender = require('prerender-node')
const app = express()

app.use(prerender.set('prerenderToken', 'Od9j7U6qiSebaLRsAg25'))

app.use(express.static(path.resolve(__dirname, '..', 'build')))
app.use((_req, res, _next) => {
  res.sendFile(path.join(__dirname, '..', 'build', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`SSR running on port ${PORT}`)
})
