import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  const basePath = process.env.NEXT_PUBLIC_HOST
  const imgPath = `${basePath}/img/logo_preview_h3eywm.png`
  return (
    <Html lang='fr'>
      <Head>
        <meta charSet='utf-8' />
        <meta httpEquiv='Content-Type' content='text/html; charset=utf-8' />

        <meta name='language' content='French' />
        <meta name='robots' content='index, follow' />
        <meta
          property='og:description'
          content='Une Legaltech de mise en relation avec les professionnels du droit et du chiffre de la zone Europe-Maghreb. Jamais la recherche d’avocat, d’huissier, notaire, expert-comptable, n’a été plus facile. Consultez des experts dans leurs domaines.'
        />
        <meta
          property='twitter:description'
          content='Une Legaltech de mise en relation avec les professionnels du droit et du chiffre de la zone Europe-Maghreb. Jamais la recherche d’avocat, d’huissier, notaire, expert-comptable, n’a été plus facile. Consultez des experts dans leurs domaines.'
        />
        <meta property='twitter:image' content={imgPath} />
        <meta property='og:image' content={imgPath} />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
