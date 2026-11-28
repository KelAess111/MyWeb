import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { musicAlbums, musicMakers, musicRecommendationsTree } from '../data/musicRecommendations'
import { useImageLoadState } from '../hooks/useImageLoadState'
import { useWritingWorkspace } from '../hooks/useWritingWorkspace'
import { MUSIC_WRITING_WORKSPACE } from '../services/writingService'
import RecordPiano, { pianoPreviews } from '../components/RecordPiano'
import Annotate from '../components/Annotate'

const EMPTY_COPY = '作者待补充'
const MAKER_ROTATION_INTERVAL = 5200
const MAKER_MANUAL_RESUME_DELAY = 6500
const MAKER_TRANSITION_DURATION = 1250
const MAKER_SWIPE_THRESHOLD = 40

const fullPianoScores = {
  'album-少女a': '/music-scores/shoujo-a-performance.json',
  'album-脳漿炸裂': '/music-scores/noushou-performance.json',
  'album-携帯恋話': '/music-scores/keitai-performance.json',
  'album-虚無': '/music-scores/kyomu-performance.json',
  'album-鍵': '/music-scores/momoiro-revised-performance.json',
  'album-1000年生': '/music-scores/1000-performance.json',
  'album-起死開戦': '/music-scores/kishi-kaisen-performance.json',
  'album-ロミオとシンデレラ': '/music-scores/romeo-performance.json',
  'album-怪物': '/music-scores/monster-performance.json',
  'album-アンノウン・マザーグース': '/music-scores/goose-performance.json',
  'album-ロウワー': '/music-scores/lower-v12-performance.json',
  'album-又三郎': '/music-scores/matasaburo-performance.json',
  'album-帝国少女': '/music-scores/imperial-girl-performance.json',
  'album-拟剧论': '/music-scores/dramaturgy-performance.json',
  'album-熱異常': '/music-scores/heat-abnormal-performance.json',
}

const fullScoreDetails = {
  'album-少女a': { credit: '原曲 椎名もた · 双钢琴谱 yorutsuki', autoTranscribed: true, playLabel: '试播双钢琴合奏（自动识谱）' },
  'album-脳漿炸裂': { credit: '原曲 れるりり · 钢琴 I 谱 yorutsuki', autoTranscribed: true, playLabel: '试播钢琴 I（自动识谱）' },
  'album-携帯恋話': { credit: '原曲 まふまふ · 钢琴谱 yorutsuki', autoTranscribed: true },
  'album-虚無': { credit: '原曲 ¿?shimon · 钢琴谱 yorutsuki', autoTranscribed: true },
  'album-鍵': { credit: '原曲 いよわ · 钢琴改编 ぽてかめこ · 制谱 EmmatheCat_lol', playLabel: '播放钢琴全曲' },
  'album-1000年生': { credit: '原曲 いよわ · 钢琴谱 yorutsuki', autoTranscribed: true },
  'album-起死開戦': { credit: '原曲 millsage · 键盘谱 cumin', autoTranscribed: true, playLabel: '试播键盘声部（自动识谱）' },
  'album-ロミオとシンデレラ': { credit: '原曲 doriko · 钢琴改编 WILEFIRE', autoTranscribed: true },
  'album-怪物': { credit: '原曲 YOASOBI · C 大调钢琴编配 WILEFIRE-1', autoTranscribed: true, playLabel: '试播钢琴改编（自动识谱）' },
  'album-アンノウン・マザーグース': { credit: '原曲 wowaka · 钢琴改编 WILEFIRE', autoTranscribed: true },
  'album-又三郎': { credit: '原曲 ヨルシカ · 钢琴 MIDI' },
  'album-ロウワー': { credit: '原曲 ぬゆり · 钢琴版 marasy · 制谱 Xai_metafnix', autoTranscribed: true },
}

const albumScores = {
  'album-少女a': [
    { label: '钢琴 I', prefix: 'shoujo-a-piano-i-page', pages: 6, pdf: 'shoujo-a-piano-i.pdf' },
    { label: '钢琴 II', prefix: 'shoujo-a-page', pages: 7, pdf: 'shoujo-a.pdf' },
  ],
  'album-脳漿炸裂': { prefix: 'noushou-page', pages: 7, pdf: 'noushou.pdf' },
  'album-携帯恋話': { prefix: 'keitai-page', pages: 4, pdf: 'keitai.pdf' },
  'album-虚無': { prefix: 'kyomu-page', pages: 4, pdf: 'kyomu.pdf' },
  'album-鍵': { prefix: 'momoiro-revised-page', pages: 4, pdf: 'momoiro-revised.pdf' },
  'album-1000年生': { prefix: '1000-page', pages: 8, pdf: '1000.pdf' },
  'album-起死開戦': { prefix: 'kishi-kaisen-page', pages: 6, pdf: 'kishi-kaisen.pdf' },
  'album-ロミオとシンデレラ': { prefix: 'romeo-page', pages: 3, pdf: 'romeo.pdf' },
  'album-怪物': { prefix: 'monster-page', pages: 2, pdf: 'monster.pdf' },
  'album-アンノウン・マザーグース': { prefix: 'goose-page', pages: 8, pdf: 'goose.pdf' },
  'album-ロウワー': { prefix: 'lower-v12-page', pages: 9, pdf: 'lower-v12.pdf' },
  'album-帝国少女': { prefix: 'imperial-girl', pages: 4 },
  'album-拟剧论': { prefix: 'drama', pages: 7, pdf: 'dramaturgy.pdf' },
  'album-熱異常': { prefix: 'heat', pages: 9, pdf: 'heat-abnormal.pdf' },
}

function MusicScoreDialog({ score, onClose }) {
  const dialog = useRef(null)
  const [page, setPage] = useState(1)

  useEffect(() => {
    dialog.current.showModal()
  }, [])

  function turnPage(delta) {
    setPage(current => current + delta)
    dialog.current.scrollTop = 0
  }

  return <dialog ref={dialog} className="music-score-dialog" aria-labelledby="music-score-title" onClose={onClose}>
    <header className="music-score-header">
      <strong id="music-score-title">{score.title} · 五线谱</strong>
      <button type="button" onClick={() => turnPage(-1)} disabled={page === 1}>上一页</button>
      <span aria-live="polite">{page} / {score.pages}</span>
      <button type="button" onClick={() => turnPage(1)} disabled={page === score.pages}>下一页</button>
      {score.pdf && <a href={`/music-scores/${score.pdf}`} download>下载 PDF</a>}
      <button type="button" onClick={() => dialog.current.close()}>关闭谱面</button>
    </header>
    <img className="music-score-image" src={`/music-scores/${score.prefix}-${page}.jpg`} alt={`《${score.title}》第 ${page} 页`} />
  </dialog>
}

function MusicImage({ item, className = '' }) {
  const { status, handleLoad, handleError } = useImageLoadState(item.src)
  return <span className={`music-image music-image--${status} ${className}`}>
    {item.src ? <img src={item.src} alt={item.name} loading="lazy" decoding="async" onLoad={handleLoad} onError={handleError} /> : null}
    {status === 'loading' ? <span>图片加载中…</span> : null}
    {status === 'error' || status === 'empty' ? <span>图片暂不可用</span> : null}
  </span>
}

function getMusicEntryText(entry) {
  return [entry?.intro, entry?.detail].map((part) => String(part ?? '').trim()).filter(Boolean).join('\n\n')
}

function renderMusicText(entry) {
  const text = getMusicEntryText(entry)
  if (!text) return <p>{EMPTY_COPY}</p>
  return text.split(/\n{2,}/).map((paragraph, index) => <p key={`${entry?.id ?? 'music-copy'}-${index}`}>{paragraph}</p>)
}

function MusicReviewEditor({ entry, isOpen, onSave, onClose, isSaving = false, error = '' }) {
  const [draftText, setDraftText] = useState('')
  const [validationError, setValidationError] = useState('')
  const dialogRef = useRef(null)
  const returnFocusRef = useRef(null)
  const isMaker = entry?.meta?.kind === 'maker'

  useEffect(() => {
    if (!isOpen || !entry) return undefined
    returnFocusRef.current = document.activeElement
    const initTimer = window.setTimeout(() => {
      setDraftText(getMusicEntryText(entry))
      setValidationError('')
      dialogRef.current?.querySelector('textarea, button')?.focus()
    }, 0)
    return () => {
      window.clearTimeout(initTimer)
      if (returnFocusRef.current instanceof HTMLElement) returnFocusRef.current.focus()
    }
  }, [entry, isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSaving) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSaving, onClose])

  if (!isOpen || !entry) return null

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextText = draftText.trim()
    if (!nextText) {
      setValidationError(isMaker ? '请先写下这位制作人的评价。' : '请先写下这张专辑的乐评。')
      return
    }
    setValidationError('')
    await onSave({ ...entry, intro: '', detail: nextText, blocks: [], annotations: [] })
  }

  return <div className="music-editor-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSaving) onClose() }}>
    <form ref={dialogRef} className="music-editor-modal" role="dialog" aria-modal="true" aria-labelledby="music-editor-title" onSubmit={handleSubmit}>
      <div className="music-editor-heading">
        <span className="section-kicker">{isMaker ? 'Maker note' : 'Album review'}</span>
        <h2 id="music-editor-title">{isMaker ? '编辑制作人评价' : '编辑乐评'}</h2>
        <p>{entry.title}</p>
      </div>
      <label className="music-editor-field">
        <span>{isMaker ? '评价' : '乐评'}</span>
        <textarea value={draftText} onChange={(event) => setDraftText(event.target.value)} rows={8} placeholder={isMaker ? '写下对这位制作人的评价…' : '写下这张专辑的乐评…'} />
      </label>
      {validationError || error ? <p className="music-editor-error" role="alert">{validationError || error}</p> : null}
      <div className="music-editor-actions">
        <button type="button" className="btn secondary" onClick={onClose} disabled={isSaving}>取消</button>
        <button type="submit" className="btn" disabled={isSaving}>{isSaving ? '保存中…' : (isMaker ? '保存评价' : '保存乐评')}</button>
      </div>
    </form>
  </div>
}

function MusicPage() {
  const workspace = useWritingWorkspace({ workspace: MUSIC_WRITING_WORKSPACE, fallbackTree: musicRecommendationsTree })
  const [makerIndex, setMakerIndex] = useState(0)
  const [makerTransition, setMakerTransition] = useState(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [openScore, setOpenScore] = useState(null)
  const [pianoRequest, setPianoRequest] = useState(null)
  const stopPiano = useCallback(() => setPianoRequest(null), [])
  const [lockedAlbum, setLockedAlbum] = useState(null)
  const [albumsExpanded, setAlbumsExpanded] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)
  const dragRef = useRef(null)
  const activeMakerRef = useRef(0)
  const autoplayTimerRef = useRef(null)
  const manualResumeTimerRef = useRef(null)
  const transitionTimerRef = useRef(null)
  const hoveredRef = useRef(false)
  const hiddenRef = useRef(false)
  const navigateRef = useRef(null)

  const makerEntries = useMemo(() => new Map((workspace.writingTree?.children ?? []).filter((entry) => entry.meta?.kind === 'maker').map((entry) => [entry.meta.assetKey, entry])), [workspace.writingTree])
  const fallbackMakerEntries = useMemo(() => new Map(musicRecommendationsTree.children.filter((entry) => entry.meta?.kind === 'maker').map((entry) => [entry.meta.assetKey, entry])), [])
  const albumEntries = useMemo(() => new Map((workspace.writingTree?.children ?? []).filter((entry) => entry.meta?.kind === 'album').map((entry) => [entry.meta.assetKey, entry])), [workspace.writingTree])
  const activeMaker = musicMakers[makerIndex] ?? null

  const clearAutoplay = useCallback(() => {
    if (autoplayTimerRef.current) window.clearTimeout(autoplayTimerRef.current)
    autoplayTimerRef.current = null
  }, [])

  const clearManualResume = useCallback(() => {
    if (manualResumeTimerRef.current) window.clearTimeout(manualResumeTimerRef.current)
    manualResumeTimerRef.current = null
  }, [])

  const clearTransition = useCallback(() => {
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current)
    transitionTimerRef.current = null
    setMakerTransition(null)
  }, [])

  const startAutoplay = useCallback((delay = MAKER_ROTATION_INTERVAL) => {
    clearAutoplay()
    if (reducedMotion || musicMakers.length < 2 || hoveredRef.current || hiddenRef.current) return
    autoplayTimerRef.current = window.setTimeout(() => {
      autoplayTimerRef.current = null
      if (!hoveredRef.current && !hiddenRef.current && !reducedMotion) {
        navigateRef.current?.(1)
      }
    }, delay)
  }, [clearAutoplay, reducedMotion])

  const resumeAfterManualInput = useCallback(() => {
    clearManualResume()
    clearAutoplay()
    if (reducedMotion || musicMakers.length < 2 || hoveredRef.current || hiddenRef.current) return
    manualResumeTimerRef.current = window.setTimeout(() => {
      manualResumeTimerRef.current = null
      startAutoplay()
    }, MAKER_MANUAL_RESUME_DELAY)
  }, [clearAutoplay, clearManualResume, reducedMotion, startAutoplay])

  const navigate = useCallback((direction, { resetAutoplay = false } = {}) => {
    if (musicMakers.length < 2) return
    const fromIndex = activeMakerRef.current
    const toIndex = (fromIndex + direction + musicMakers.length) % musicMakers.length
    activeMakerRef.current = toIndex
    clearTransition()
    if (!reducedMotion) {
      setMakerTransition({ fromIndex, toIndex, direction: direction > 0 ? 'next' : 'previous' })
      transitionTimerRef.current = window.setTimeout(() => {
        transitionTimerRef.current = null
        setMakerTransition(null)
      }, MAKER_TRANSITION_DURATION)
    }
    setMakerIndex(toIndex)
    if (resetAutoplay) resumeAfterManualInput()
    else startAutoplay()
  }, [clearTransition, reducedMotion, resumeAfterManualInput, startAutoplay])

  useEffect(() => {
    navigateRef.current = navigate
  }, [navigate])

  useEffect(() => {
    activeMakerRef.current = Math.min(makerIndex, Math.max(0, musicMakers.length - 1))
  }, [makerIndex])

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const updateMotion = () => {
      const nextReduced = Boolean(mediaQuery?.matches)
      setReducedMotion(nextReduced)
      if (nextReduced) clearTransition()
      else startAutoplay()
    }
    updateMotion()
    mediaQuery?.addEventListener?.('change', updateMotion)
    return () => mediaQuery?.removeEventListener?.('change', updateMotion)
  }, [clearTransition, startAutoplay])

  useEffect(() => {
    startAutoplay()
    const handleVisibility = () => {
      hiddenRef.current = document.hidden
      if (document.hidden) {
        clearAutoplay()
        clearManualResume()
      } else {
        startAutoplay()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      clearAutoplay()
      clearManualResume()
      clearTransition()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [clearAutoplay, clearManualResume, clearTransition, startAutoplay])

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target
      const isTextEntry = target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      if (isTextEntry) return
      if (event.key === 'Escape') setLockedAlbum(null)
      if (event.key === 'ArrowRight') navigateRef.current?.(1, { resetAutoplay: true })
      if (event.key === 'ArrowLeft') navigateRef.current?.(-1, { resetAutoplay: true })
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const selectMaker = (index) => {
    if (!musicMakers.length || index === makerIndex) return
    const direction = (index - makerIndex + musicMakers.length) % musicMakers.length <= musicMakers.length / 2 ? 1 : -1
    const target = (index + musicMakers.length) % musicMakers.length
    navigateRef.current?.(direction, { resetAutoplay: true })
    if (target !== (makerIndex + direction + musicMakers.length) % musicMakers.length) {
      activeMakerRef.current = target
      clearTransition()
      setMakerIndex(target)
    }
  }

  const handlePointerDown = (event) => {
    const target = event.target instanceof Element ? event.target : null
    if (musicMakers.length < 2 || (event.pointerType === 'mouse' && event.button !== 0) || target?.closest('button, a, input, textarea, select, [data-no-reel-drag]')) return
    dragRef.current = { id: event.pointerId, x: event.clientX }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const handlePointerUp = (event) => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag || drag.id !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    const delta = event.clientX - drag.x
    if (Math.abs(delta) > MAKER_SWIPE_THRESHOLD) navigateRef.current?.(delta < 0 ? 1 : -1, { resetAutoplay: true })
  }

  const handleSave = async (nextEntry) => {
    if (!editingEntry) return
    await workspace.saveNode({ ...nextEntry, id: editingEntry.id, slug: editingEntry.slug, type: 'entry', title: editingEntry.title, meta: editingEntry.meta }, { mode: 'node' })
    setEditingEntry(null)
  }

  const getMakerSlot = (index) => {
    if (index === makerIndex) return 'feature'
    if (makerTransition?.fromIndex === index) {
      return `exiting-${makerTransition.direction}`
    }
    if (makerTransition?.toIndex === index) {
      return 'entering'
    }
    return 'queue'
  }

  const getMakerQueuePosition = (index) => {
    if (index === makerIndex || !musicMakers.length) return 0
    return (index - makerIndex + musicMakers.length) % musicMakers.length - 1
  }

  const getMakerItemStyle = (index) => ({
    '--maker-queue-index': getMakerQueuePosition(index),
    '--maker-queue-center': Math.max(0, musicMakers.length - 2) / 2,
  })

  if (!workspace.writingTree && workspace.isLoadingTree) return <main className="music-page-loading" role="status">音乐喜好加载中…</main>

  return <main className="music-page">
    <section className="music-hero" aria-labelledby="music-page-title">
      <div><span className="section-kicker">Works / 音乐喜好</span><h1 id="music-page-title">音乐喜好</h1><p>全体队员，欣赏音乐！</p></div>
      <div className="music-actions"><Link to="/interests" className="music-back-link">← 返回个人兴趣</Link></div>
    </section>

    {workspace.isAuthorMode ? <aside className={`writing-author-drawer music-author-drawer ${workspace.authorDrawerOpen ? 'is-open' : ''}`} aria-label="作者验证">
      <button type="button" className="writing-author-drawer-toggle" onClick={() => workspace.setAuthorDrawerOpen((value) => !value)} aria-expanded={workspace.authorDrawerOpen}><span>作者验证</span><span>{workspace.authorDrawerOpen ? '收起' : '展开'}</span></button>
      {workspace.authorDrawerOpen ? <div className="writing-author-drawer-panel"><p className="hidden-space-writing-count">当前作者模式入口：?edit=K</p><button type="button" className="btn secondary" onClick={workspace.requestAuthorAccess}>发送验证码</button><label className="writing-author-field"><span>6 位验证码</span><input inputMode="numeric" maxLength={6} value={workspace.authorOtp} onChange={(event) => workspace.setAuthorOtp(event.target.value)} /></label><button type="button" className="btn secondary" onClick={workspace.verifyOtp}>验证并启用编辑</button>{workspace.authorNotice ? <p className="writing-author-notice">{workspace.authorNotice}</p> : null}</div> : null}
    </aside> : null}

    <section className="music-maker-section" aria-labelledby="music-makers-title">
      <div className="music-section-heading"><span className="section-kicker">Makers / 制作人</span><h2 id="music-makers-title">正在听谁</h2></div>
      {musicMakers.length && activeMaker ? <div className={`music-reel ${reducedMotion ? 'is-reduced-motion' : ''}`} aria-live="polite" aria-roledescription="carousel" aria-label={`制作人 ${makerIndex + 1} / ${musicMakers.length}`}>
        <div className="music-maker-stage" onMouseEnter={() => { hoveredRef.current = true; clearAutoplay() }} onMouseLeave={() => { hoveredRef.current = false; startAutoplay() }} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} onPointerCancel={() => { dragRef.current = null }}>
          <div className="music-maker-queue-wrap music-maker-queue-wrap--left"><span className="music-maker-queue-label">QUEUE / 制作人队列</span></div>
          <div className="music-maker-items" aria-label="制作人选择">
            {musicMakers.map((maker, index) => {
              const slot = getMakerSlot(index)
              const makerEntry = makerEntries.get(maker.assetKey) ?? fallbackMakerEntries.get(maker.assetKey) ?? null
              const isCurrent = index === makerIndex
              return <div className={`music-maker-item music-maker-item--${slot}`} style={getMakerItemStyle(index, slot)} key={maker.assetKey}>
                <button type="button" className={`music-maker-avatar ${isCurrent ? 'is-selected' : ''}`} onClick={() => selectMaker(index)} aria-label={`选择制作人 ${maker.name}`} aria-current={isCurrent ? 'true' : undefined}>
                  <MusicImage item={maker} className="music-maker-avatar-image" />
                </button>
                {isCurrent ? <div className="music-maker-info">
                  <span className="section-kicker">当前制作人 / NOW PLAYING</span>
                  <h3>{maker.name}</h3>
                  <div className="music-maker-review">{renderMusicText(makerEntry)}</div>
                  {(workspace.canEdit || workspace.isAuthorMode) && makerEntry ? <button type="button" data-no-reel-drag onPointerDown={(event) => event.stopPropagation()} onClick={() => { if (workspace.canEdit) setEditingEntry(makerEntry); else workspace.setAuthorDrawerOpen(true) }}>{workspace.canEdit ? '编辑制作人评价' : '验证后编辑制作人评价'}</button> : null}
                </div> : null}
              </div>
            })}
          </div>
          <div className="music-maker-queue-wrap music-maker-queue-wrap--right" aria-hidden="true"><span className="music-maker-queue-label">NEXT / 稍后播放</span></div>
        </div>
        <div className="music-reel-controls">
          <button type="button" className="music-reel-control" onClick={() => navigateRef.current?.(-1, { resetAutoplay: true })} aria-label="上一位制作人" disabled={musicMakers.length < 2}>‹</button>
          <span className="music-maker-counter">{String(makerIndex + 1).padStart(2, '0')} / {String(musicMakers.length).padStart(2, '0')}</span>
          <button type="button" className="music-reel-control" onClick={() => navigateRef.current?.(1, { resetAutoplay: true })} aria-label="下一位制作人" disabled={musicMakers.length < 2}>›</button>
        </div>
      </div> : <div className="music-empty-state"><strong>还没有制作人图片</strong><p>将图片放入 src/assets/music_share/maker 后，这里会自动生成胶卷展示。</p></div>}
    </section>

    <section className="music-albums" aria-labelledby="music-albums-title">
      <div className="music-section-heading">
        <span className="section-kicker">Records / 专辑</span>
        <h2 id="music-albums-title">唱片盒</h2>
        {musicAlbums.length > 1 ? (
          <button
            type="button"
            className="music-albums-toggle"
            aria-expanded={albumsExpanded}
            aria-controls="music-albums-list"
            onClick={() => {
              if (albumsExpanded) setLockedAlbum(null)
              setAlbumsExpanded(!albumsExpanded)
            }}
          >
            {albumsExpanded ? '收起唱片' : '展开唱片'}
          </button>
        ) : null}
      </div>
      <div className="music-albums-stack" data-collapsed={musicAlbums.length > 1 && !albumsExpanded}>
        <div className="music-albums-stack-inner">
          <button type="button" className="music-albums-stack-button" aria-label="展开唱片" aria-controls="music-albums-list" aria-expanded={albumsExpanded} inert={musicAlbums.length < 2 || albumsExpanded} onClick={(event) => {
            event.currentTarget.closest('.music-albums').querySelector('.music-albums-toggle')?.focus()
            setAlbumsExpanded(true)
          }}>
            {musicAlbums.slice(0, 3).reverse().map((album) => <MusicImage key={album.assetKey} item={album} />)}
          </button>
        </div>
      </div>
      <div id="music-albums-list" className="music-albums-list" data-expanded={musicAlbums.length <= 1 || albumsExpanded} inert={musicAlbums.length > 1 && !albumsExpanded}>
        <div className="music-albums-grid">
          {musicAlbums.length ? musicAlbums.map((album, index) => {
            const entry = albumEntries.get(album.assetKey)
            const open = lockedAlbum === album.assetKey
            const preview = pianoPreviews[album.assetKey]
            const fullScore = fullPianoScores[album.assetKey]
            const fullScoreInfo = fullScoreDetails[album.assetKey]
            const scores = albumScores[album.assetKey]
            const credit = preview?.credit ?? fullScoreInfo?.credit
            const reviewId = `music-record-review-${index}`
            return <article className={`music-record-box ${open ? 'is-open' : ''}`} key={album.assetKey}>
              <button type="button" className="music-record-toggle" onClick={() => setLockedAlbum((current) => current === album.assetKey ? null : album.assetKey)} aria-expanded={open} aria-controls={reviewId}>
                <span className="music-record-sleeve">
                  <MusicImage item={album} />
                  <span className="music-record-disc-stack" aria-hidden="true"><span className="music-record-disc" /></span>
                </span>
                <span className="music-record-meta"><span className="music-record-title">{album.track}</span><span className="music-record-label"><small>{open ? '收起乐评' : '查看乐评'}</small></span></span>
              </button>
              <div className="music-record-review" id={reviewId} inert={!open}>
                <div className="music-record-review-clip">
                  <div className="music-record-review-content">
                    {renderMusicText(entry)}
                    {(preview || fullScore) && <div className="music-piano-preview">
                      {preview && <button type="button" onClick={() => pianoRequest === preview ? stopPiano() : setPianoRequest(preview)}>
                        {pianoRequest === preview ? '停止钢琴片段' : '播放钢琴片段'}
                      </button>}
                      {fullScore && <button type="button" onClick={() => pianoRequest?.fullScore === fullScore
                        ? stopPiano()
                        : setPianoRequest({ title: album.track, fullScore })}>
                        {pianoRequest?.fullScore === fullScore ? '停止全曲' : (fullScoreInfo?.playLabel ?? ((preview || fullScoreInfo?.autoTranscribed) ? '试播全曲（自动识谱）' : '播放钢琴全曲'))}
                      </button>}
                      <small>{credit}</small>
                    </div>}
                    {scores && <div className="music-piano-preview">
                      {[scores].flat().map(score => <button key={score.prefix} type="button" onClick={() => setOpenScore({
                        ...score,
                        title: score.label ? `${album.track} · ${score.label}` : album.track,
                      })}>
                        {score.label ? `查看${score.label}谱` : '查看完整五线谱'}
                      </button>)}
                    </div>}
                    {workspace.canEdit && entry ? <button type="button" onClick={() => setEditingEntry(entry)}>编辑乐评</button> : null}
                  </div>
                </div>
              </div>
            </article>
          }) : <div className="music-empty-state"><strong>还没有专辑图片</strong><p>将图片放入 src/assets/music_share/music 后，这里会自动生成唱片盒。</p></div>}
        </div>
      </div>
    </section>

    {openScore && <MusicScoreDialog score={openScore} onClose={() => setOpenScore(null)} />}
    <RecordPiano request={pianoRequest} onStop={stopPiano} />
    <MusicReviewEditor entry={editingEntry} isOpen={Boolean(editingEntry)} onSave={handleSave} onClose={() => setEditingEntry(null)} isSaving={workspace.isSaving} error={workspace.editorError} />
  </main>
}

export default MusicPage
