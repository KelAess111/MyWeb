import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { portfolioProjects } from '../data/portfolioProjects'
import { RecruiterArticlePreview } from '../components/VisitorGuide'
import '../styles/portfolio.css'

function PortfolioPage({ onFinishRecruiterGuide }) {
  const { hash } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const project = portfolioProjects.find(({ id }) => hash === `#${id}`)
    if (!project) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const card = document.getElementById(project.id)
    card?.scrollIntoView({ block: 'start', behavior: 'instant' })
    card?.querySelector('a')?.focus({ preventScroll: true })
  }, [hash])

  return (
    <main className="portfolio-page">
      <section className="section portfolio-projects-section" id="portfolio">
        <div className="section-heading">
          <span className="section-kicker">Portfolio / Selected Games</span>
          <h1>个人作品集</h1>
          <p>这里记录我参与开发和独立制作的游戏。双击作品卡片或选择「查看详情」进入项目页。</p>
        </div>

        <div className="portfolio-project-list">
          {portfolioProjects.map((project, index) => {
            const path = `/portfolio/${project.id}`
            return (
              <article
                key={project.id}
                id={project.id}
                className="portfolio-project"
                aria-labelledby={`${project.id}-title`}
                onDoubleClick={(event) => {
                  if (!event.target.closest('a')) navigate(path)
                }}
              >
                <div className="portfolio-project-visual" style={project.coverAspectRatio && { '--portfolio-cover-ratio': project.coverAspectRatio }}>
                  <img src={project.cover} alt={project.coverAlt} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
                </div>
                <div className="portfolio-project-content">
                  <div className="portfolio-project-meta"><span>{project.category}</span><span>{project.status}</span></div>
                  <h2 id={`${project.id}-title`}>{project.title}</h2>
                  <p className="portfolio-project-description">{project.summary}</p>
                  <Link className="portfolio-detail-link" to={path} aria-label={`查看《${project.title}》详情`}>
                    查看详情 <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
        {onFinishRecruiterGuide && <RecruiterArticlePreview onFinish={onFinishRecruiterGuide} />}
      </section>
    </main>
  )
}

export default PortfolioPage
