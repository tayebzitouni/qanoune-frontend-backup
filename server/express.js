import express from 'express'
import path from 'path'

const PORT = process.env.PORT || 8080
const app = express()

app.use(
  require('prerender-node').set(
    'prerenderServiceUrl',
    'http://localhost:5055/',
  ),
)

app.use(express.static(path.resolve(__dirname, '..', 'build')))
app.use((_req, res, _next) => {
  res.sendFile(path.join(__dirname, '..', 'build', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`SSR running on port ${PORT}`)
})
