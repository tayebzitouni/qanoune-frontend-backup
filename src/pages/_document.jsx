import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang='fr'>
      <Head>
        <meta charSet='utf-8' />
        <meta httpEquiv='Content-Type' content='text/html; charset=utf-8' />

        <meta property='og:locale' content='fr_FR' />
        <meta name='language' content='French' />
        <meta name='robots' content='index, follow' />
        <meta
          property='twitter:domain'
          content={process.env.NEXT_PUBLIC_HOST}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
