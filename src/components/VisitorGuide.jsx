import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { DataStreams, Glyphs } from './HomeIntro'
import '../styles/visitor-guide.css'

const steps = {
  profile: {
    count: '1 / 3',
    title: '先认识一下我',
    detail: '个人页里有我的创作方向、兴趣和联系方式。',
    target: '关于我',
    action: '进入个人页',
    to: '/profile',
  },
  portfolio: {
    count: '2 / 3',
    title: '接着看看我的作品',
    detail: '作品集收录了游戏项目、我负责的部分和试玩下载。',
    target: '作品',
    action: '查看作品集',
    to: '/portfolio',
  },
}

function GuideDialog({ className = '', labelId, onCancel, children }) {
  const dialogRef = useRef(null)
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return createPortal(
    <dialog
      ref={dialogRef}
      className={`visit-dialog ${className}`}
      aria-labelledby={labelId}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      {children}
    </dialog>,
    document.body,
  )
}

export function VisitorChoice({ onChoose }) {
  const [pendingRole, setPendingRole] = useState(null)
  const choose = (role) => {
    if (pendingRole) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onChoose(role)
    else setPendingRole(role)
  }
  useEffect(() => {
    if (!pendingRole) return
    const timeout = window.setTimeout(() => onChoose(pendingRole), 1580)
    return () => window.clearTimeout(timeout)
  }, [pendingRole, onChoose])

  return (
    <GuideDialog
      className={`visit-dialog--choice${pendingRole ? ' home-intro--shatter' : ''}`}
      labelId="visitor-choice-title"
      onCancel={() => choose('visitor')}
    >
      <DataStreams />
      <section className="visitor-choice">
        <div className="home-intro-heading">
          <div className="home-intro-kicker" aria-hidden="true"><Glyphs text="WELCOME" offset={1} /></div>
          <h2 id="visitor-choice-title" aria-label="你想怎样逛这里？">
            <span className="visit-glyphs" aria-hidden="true"><Glyphs text="你想怎样逛这里？" offset={9} /></span>
          </h2>
        </div>
        <div className="visitor-choice-options">
          <button type="button" disabled={Boolean(pendingRole)} onClick={() => choose('hr')}>
            <strong>我是 HR</strong>
            <span>从个人介绍开始，看项目和拆解案</span>
          </button>
          <button type="button" disabled={Boolean(pendingRole)} onClick={() => choose('visitor')}>
            <strong>普通访客</strong>
            <span>进入首页，自由浏览</span>
          </button>
        </div>
      </section>
    </GuideDialog>
  )
}

function useSpotlightRect(step, collapsed) {
  const [box, setBox] = useState(null)
  useLayoutEffect(() => {
    if (collapsed) return
    const target = document.querySelector(`[data-recruiter-target="${step}"]`)
    const update = () => {
      const rect = target?.getBoundingClientRect()
      if (!rect?.width || rect.bottom < 0 || rect.top >= window.innerHeight ||
          rect.left < 0 || rect.right > window.innerWidth || rect.bottom + 105 > window.innerHeight) {
        setBox(null)
        return
      }
      const width = Math.min(352, window.innerWidth - 32)
      const center = rect.left + rect.width / 2
      const left = Math.max(16, Math.min(center - width / 2, window.innerWidth - width - 16))
      setBox({ x: rect.x - 5, y: rect.y - 4, w: rect.width + 10, h: rect.height + 8, center, left })
    }
    update()
    const observer = new ResizeObserver(update)
    if (target) observer.observe(target)
    const navbar = target?.closest('.navbar')
    if (navbar) observer.observe(navbar)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [step, collapsed])
  return box
}

export function RecruiterSpotlight({ step, collapsed, onRead, onSkip }) {
  const info = steps[step]
  const box = useSpotlightRect(step, collapsed)
  if (collapsed) {
    return (
      <aside className="visit-dock" aria-label="招聘导览">
        <Link className="visit-primary" to={info.to}>继续看作品集 <span aria-hidden="true">↗</span></Link>
        <button type="button" className="visit-quiet" onClick={onSkip}>结束导览</button>
      </aside>
    )
  }

  return (
    <GuideDialog className={box ? 'visit-dialog--spotlight' : ''} labelId="recruiter-step-title" onCancel={onSkip}>
      {box && (
        <>
          <Link
            to={info.to}
            aria-label={info.action}
            className="visit-spotlight"
            style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
          />
          <span className="visit-arrow" aria-hidden="true" style={{ left: box.center, top: box.y + box.h + 6 }} />
        </>
      )}
      <section
        className="visit-panel visit-step"
        style={box ? { left: box.left, '--visit-step-top': `${box.y + box.h + 45}px` } : undefined}
      >
        <p className="visit-progress">招聘导览 · {info.count}</p>
        <h2 id="recruiter-step-title">{info.title}</h2>
        <p>{info.detail}</p>
        <div className="visit-actions">
          <Link className="visit-primary" to={info.to}>{info.action} <span aria-hidden="true">↗</span></Link>
          {step === 'portfolio' && <button type="button" className="visit-quiet" onClick={onRead}>先阅读个人页</button>}
          <button type="button" className="visit-quiet" onClick={onSkip}>跳过导览</button>
        </div>
      </section>
    </GuideDialog>
  )
}

export function RecruiterArticlePreview({ onFinish }) {
  const previewRef = useRef(null)
  const goToPreview = () => {
    previewRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
    previewRef.current?.querySelector('a')?.focus({ preventScroll: true })
  }

  return (
    <>
      <aside className="visit-dock" aria-label="招聘导览">
        <button type="button" className="visit-primary" onClick={goToPreview}>下一站 · 拆解案 <span aria-hidden="true">↓</span></button>
        <button type="button" className="visit-quiet" onClick={onFinish}>结束导览</button>
      </aside>
      <section className="visit-article" ref={previewRef} aria-labelledby="visit-article-title">
        <Link to="/share#kiriaina" onClick={onFinish}>
          <img src="/article-images/kiriaina/image6.jpg" alt="" loading="lazy" decoding="async" />
          <div className="visit-article-copy">
            <p className="visit-progress">招聘导览 · 3 / 3</p>
            <h2 id="visit-article-title">令时焥夏 KiriAINa 绘画风格拆解</h2>
            <p>从构图、用色和高光出发，记录我如何观察和拆解画面。</p>
            <span className="visit-primary">去资料分享看拆解案 <span aria-hidden="true">↗</span></span>
            <small>配图 · 令时焥夏 KiriAINa</small>
          </div>
        </Link>
      </section>
    </>
  )
}
