import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useRef, useState } from 'react'
import { LuHelpCircle, LuRotateCcw, LuX } from 'react-icons/lu'

import { COOKIE_CHANGED_EVENT, loadCookiePrefs } from '@/lib/cookies'

import {
  CHAT_GREETING,
  CHAT_LINKS,
  CHAT_TOPICS,
  ChatQuestion,
} from './chatContent'
import { OPEN_CHAT_EVENT } from './openChat'

type Turn = ChatQuestion

/*
 * Qanoune Connect assistant: a scripted FAQ, not an AI. There is no request,
 * provider, account or history — the visitor picks a topic and a question and
 * gets the stored answer and a link to a real page.
 */
const QanouneChat = () => {
  const { pathname } = useRouter()
  const checkoutRoute =
    /^\/(reservation|paiement|inscription|adhesion|mon-espace)(\/|$)/.test(
      pathname,
    )
  const [open, setOpen] = useState(false)
  const [topicId, setTopicId] = useState(CHAT_TOPICS[0].id)
  const [turns, setTurns] = useState<Turn[]>([])
  const [bannerShown, setBannerShown] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

  const topic = CHAT_TOPICS.find((t) => t.id === topicId) ?? CHAT_TOPICS[0]

  useEffect(() => {
    const openIt = () => setOpen(true)
    window.addEventListener(OPEN_CHAT_EVENT, openIt)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, openIt)
  }, [])

  // Keep clear of the cookie banner while it is still on screen.
  useEffect(() => {
    const check = () => setBannerShown(!loadCookiePrefs())
    check()
    window.addEventListener(COOKIE_CHANGED_EVENT, check)
    return () => window.removeEventListener(COOKIE_CHANGED_EVENT, check)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Show the question just asked and the start of its answer (not the end of a long
  // answer): the visitor reads from the top.
  useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const asked = body.querySelectorAll<HTMLElement>('.qc_bubble.is_user')
    const last = asked[asked.length - 1]
    body.scrollTop = last ? Math.max(last.offsetTop - 8, 0) : 0
  }, [turns, open])

  const ask = (question: ChatQuestion) => setTurns((t) => [...t, question])
  const reset = () => setTurns([])

  return (
    <div
      className={`qc_root${bannerShown ? ' has_banner' : ''}${
        checkoutRoute && !open ? ' qc_checkout_closed' : ''
      }`}
      data-testid='qanoune-chat'
    >
      {open && (
        <section
          className='qc_panel'
          role='dialog'
          aria-label='Assistante Qanoune'
        >
          <header className='qc_head'>
            <img src='/img/qanoune-avatar.png' alt='' width={40} height={40} />
            <div>
              <p className='qc_title'>Assistante Qanoune</p>
              <p className='qc_sub'>Réponses immédiates à vos questions</p>
            </div>
            {turns.length > 0 && (
              <button
                type='button'
                className='qc_icon_btn'
                onClick={reset}
                aria-label='Recommencer'
                title='Recommencer'
              >
                <LuRotateCcw />
              </button>
            )}
            <button
              type='button'
              className='qc_icon_btn'
              onClick={() => setOpen(false)}
              aria-label='Fermer le chat'
            >
              <LuX />
            </button>
          </header>

          <div className='qc_tabs' role='tablist'>
            {CHAT_TOPICS.map((t) => (
              <button
                type='button'
                role='tab'
                aria-selected={t.id === topic.id}
                key={t.id}
                className={t.id === topic.id ? 'is_active' : undefined}
                onClick={() => setTopicId(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className='qc_body' ref={bodyRef}>
            <div className='qc_bubble is_bot'>
              <p>{CHAT_GREETING}</p>
            </div>
            {turns.map((turn, i) => (
              <React.Fragment key={i}>
                <div className='qc_bubble is_user'>
                  <p>{turn.q}</p>
                </div>
                <div className='qc_bubble is_bot'>{turn.a}</div>
              </React.Fragment>
            ))}
            {turns.length > 0 && (
              <div className='qc_links'>
                <Link href={topic.cta.href}>
                  <a className='qc_cta'>{topic.cta.label}</a>
                </Link>
                {CHAT_LINKS.map((l) => (
                  <Link href={l.href} key={l.href}>
                    <a>{l.label}</a>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className='qc_questions'>
            <p className='qc_label'>Questions — {topic.label}</p>
            <ul>
              {topic.questions.map((question) => (
                <li key={question.q}>
                  <button type='button' onClick={() => ask(question)}>
                    {question.q}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {!open && (
        <button
          type='button'
          className='qc_launcher'
          onClick={() => setOpen(true)}
          aria-label='Ouvrir le chat'
        >
          <LuHelpCircle aria-hidden='true' />
          <span>Une question ?</span>
        </button>
      )}
    </div>
  )
}

export default QanouneChat
