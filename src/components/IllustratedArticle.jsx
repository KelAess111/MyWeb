function Illustration({ figure }) {
  const [src, caption] = Array.isArray(figure)
    ? [`/article-images/kiriaina/${figure[0]}.jpg`, figure[1]]
    : [figure.src, figure.caption]

  return (
    <figure className="illustrated-figure">
      <a href={src} target="_blank" rel="noreferrer" aria-label={`查看大图 · ${caption}`}>
        <img src={src} alt={caption} loading="lazy" decoding="async" />
      </a>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function Gallery({ figures }) {
  return (
    <div className={`illustrated-gallery${figures.length === 1 ? ' is-single' : ''}`}>
      {figures.map(figure => <Illustration key={figure.src ?? figure[0]} figure={figure} />)}
    </div>
  )
}

function ArticleSection({ title, level, figures = [], children }) {
  const Heading = level === 3 ? 'h3' : 'h2'

  return (
    <section className={`illustrated-section${figures.length ? '' : ' illustrated-section--full'}`}>
      <div>
        {title && <Heading>{title}</Heading>}
        {children}
      </div>
      {figures.length > 0 && <Gallery figures={figures} />}
    </section>
  )
}

function ArticleTable({ rows }) {
  const [headings, ...body] = rows

  return (
    <div className="illustrated-table">
      <table>
        <thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>
          {body.map((row, index) => (
            <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ArticleBlock({ block }) {
  if (block.type === 'table') return <ArticleTable rows={block.rows} />
  if (block.type === 'field') {
    return <p className="illustrated-field">{block.text}<span aria-hidden="true" /></p>
  }
  return <p>{block.text}</p>
}

export default function IllustratedArticle({ article }) {
  return (
    <div className={`illustrated-article${article.byline ? ' illustrated-article--project' : ''}`}>
      {article.byline?.map(line => <p className="illustrated-credit" key={line}>{line}</p>)}
      {article.intro && (
        <>
          <p className="illustrated-credit">插画 · 令时焥夏 KiriAINa</p>
          <ArticleSection figures={[
            ['image6', '《游戏人生》白 · 最初看到的作品'],
            ['ref1', '补充例图 · 虹膜附近的对比色'],
          ]}>
            {article.intro.split(/\n{2,}/).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </ArticleSection>
        </>
      )}
      {article.sections.map(section => (
        <ArticleSection key={section.title ?? 'intro'} title={section.title} level={section.level} figures={section.figures}>
          {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {section.blocks?.map((block, index) => <ArticleBlock key={index} block={block} />)}
        </ArticleSection>
      ))}
      {article.references?.length > 0 && (
        <section className="illustrated-references">
          <h2>延伸参考</h2>
          <Gallery figures={article.references} />
        </section>
      )}
      {article.ending && <p className="illustrated-ending">{article.ending}</p>}
      {article.attachments?.length > 0 && (
        <section className="illustrated-references">
          <h2>附件</h2>
          {article.attachments.map(({ title, url, filename }) => (
            <a className="btn secondary" key={url} href={url} download={filename}>
              下载 PPTX · {title}
            </a>
          ))}
        </section>
      )}
    </div>
  )
}
