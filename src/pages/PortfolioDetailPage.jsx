import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RecruiterArticlePreview } from '../components/VisitorGuide'
import { portfolioProjects } from '../data/portfolioProjects'
import '../styles/portfolio.css'

function ProjectDownloads({ project }) {
  const downloadVersion = project.downloadVersion ?? 'Windows 试玩版'
  return (
    <section className="portfolio-project-download">
      <h2>下载试玩</h2>
      <div className="portfolio-download-actions">
        {project.baiduUrl && (
          <a href={project.baiduUrl} className="btn primary" target="_blank" rel="noopener noreferrer"
            aria-label={`通过百度网盘下载《${project.title}》（新窗口打开）`}>
            百度网盘下载 <span aria-hidden="true">↗</span>
          </a>
        )}
        {project.downloadUrl && (
          <a href={project.downloadUrl} className={`btn ${project.baiduUrl ? 'portfolio-download-backup' : 'primary'}`}
            target="_blank" rel="noopener noreferrer"
            aria-label={`通过 GitHub 下载《${project.title}》${downloadVersion}（新窗口打开）`}>
            {project.baiduUrl ? 'GitHub 备用下载' : "下载 " + downloadVersion} <span aria-hidden="true">↗</span>
          </a>
        )}
        {!project.baiduUrl && !project.downloadUrl && <span className="portfolio-download-pending">试玩包待上传</span>}
      </div>
      {project.baiduCode && <p className="portfolio-baidu-info">提取码：<strong>{project.baiduCode}</strong><span>链接已包含提取码</span></p>}
      {project.baiduFileName && <p className="portfolio-download-filename">网盘文件：{project.baiduFileName}</p>}
      {project.downloadNote && <p>{project.downloadNote}</p>}
    </section>
  )
}

function ProjectMedia({ project }) {
  return (
    <div className="portfolio-detail-media">
      {project.video ? (
        <section className="portfolio-detail-panel portfolio-video-panel">
          <div className="portfolio-media-heading">
            <h2>{project.video.title}</h2>
            <a href={project.video.src} target="_blank" rel="noopener noreferrer">单独打开视频 <span aria-hidden="true">↗</span></a>
          </div>
          <video
            src={project.video.src}
            poster={project.screenshots?.[0]?.src ?? project.cover}
            controls
            playsInline
            preload="metadata"
            aria-label={`《${project.title}》${project.video.title}`}
          />
        </section>
      ) : (
        <img className="portfolio-detail-cover" src={project.cover} alt={project.coverAlt} style={project.coverAspectRatio && { '--portfolio-cover-ratio': project.coverAspectRatio }} />
      )}
      {project.screenshots?.length > 0 && (
        <section className="portfolio-detail-panel">
          <h2>游戏截图</h2>
          <div className="portfolio-screenshots">
            {project.screenshots.map(({ src, caption, alt = caption }) => (
              <figure key={src}>
                <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`查看大图：${alt}`}>
                  <img src={src} alt={alt} loading="lazy" decoding="async" />
                </a>
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default function PortfolioDetailPage({ onFinishRecruiterGuide }) {
  const { projectId } = useParams()
  const project = portfolioProjects.find(({ id }) => id === projectId)
  const titleRef = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    titleRef.current?.focus({ preventScroll: true })
  }, [projectId])

  return (
    <main className="portfolio-page">
      <section className="section portfolio-projects-section portfolio-detail-section">
        <Link to={project ? `/portfolio#${project.id}` : '/portfolio'} className="portfolio-return">
          <span aria-hidden="true">←</span> 返回作品集
        </Link>
        {project ? (
          <>
            <header className="portfolio-detail-heading">
              <div className="portfolio-project-meta"><span>{project.category}</span><span>{project.status}</span></div>
              <h1 ref={titleRef} tabIndex={-1}>{project.title}</h1>
              <p>{project.subtitle}</p>
            </header>
            <div className="portfolio-detail-grid">
              <ProjectMedia key={project.id} project={project} />
              <div className="portfolio-detail-panel portfolio-detail-info">
                <section>
                  <h2>项目介绍</h2>
                  <p className="portfolio-project-description">{project.description}</p>
                  <dl className="portfolio-project-facts">
                    {project.role && <div><dt>我的角色</dt><dd>{project.role}</dd></div>}
                    <div><dt>制作工具</dt><dd>{project.engine}</dd></div>
                    <div><dt>试玩平台</dt><dd>{project.platform}</dd></div>
                  </dl>
                </section>
                {project.responsibility && (
                  <section className="portfolio-project-role">
                    <h2>我负责的部分</h2>
                    <p>{project.responsibility}</p>
                    {project.contributions?.length > 0 && (
                      <details>
                        <summary>展开制作细节</summary>
                        <ul>{project.contributions.map(item => (
                          <li key={typeof item === 'string' ? item : item.title}>
                            {typeof item === 'string' ? item : (
                              <><strong className="portfolio-contribution-title">{item.title}</strong><span>{item.text}</span></>
                            )}
                          </li>
                        ))}</ul>
                        {project.collaborationNote && <p className="portfolio-collaboration-note">{project.collaborationNote}</p>}
                      </details>
                    )}
                  </section>
                )}
                {project.disclosure && <p className="portfolio-project-disclosure">{project.disclosure}</p>}
                <ProjectDownloads project={project} />
              </div>
            </div>
            {onFinishRecruiterGuide && <RecruiterArticlePreview onFinish={onFinishRecruiterGuide} />}
          </>
        ) : (
          <header className="portfolio-detail-heading">
            <h1 ref={titleRef} tabIndex={-1}>找不到这个项目</h1>
          </header>
        )}
      </section>
    </main>
  )
}
