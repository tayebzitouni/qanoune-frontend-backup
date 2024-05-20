import { Html, Head, Main, NextScript } from 'next/document'
import React from 'react'

export default function Document() {
  return (
    <Html lang='fr'>
      <Head>
        <meta charSet='utf-8' />
        <meta httpEquiv='Content-Type' content='text/html; charset=utf-8' />

        <meta property='og:locale' content='fr_FR' />
        <meta name='language' content='French' />
        <meta name='robots' content='index, follow' />
        <meta property='twitter:domain' content='qanoune.com' />
        <meta property='og:site_name' content='qanoune.com' />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
