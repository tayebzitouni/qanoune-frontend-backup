import { useCookies } from 'react-cookie'

const PromoWidget = () => {
  const [cookies, setCookie] = useCookies(['oustadPromo'])

  const closePromo = () => {
    setCookie('oustadPromo', true, { path: '/' })
  }

  return cookies.oustadPromo ? null : (
    <aside className='promo-bar'>
      Démarrez dès aujourd&apos;hui avec notre remise bienvenue de 50% sur
      l&apos;offre d&apos;adhésion{' '}
      <a href='/signup?plan=plan-oustad'>
        <b>OUSTAD</b>
      </a>
      .
      <button className='close-promo' onClick={closePromo}>
        X
      </button>
    </aside>
  )
}

export default PromoWidget
