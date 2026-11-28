import Image from 'next/image'
import type { ReactNode } from 'react'
import type { ArticleBlock, ArticleInline } from '@/content/contracts/insights'
import { skipImageOptimization } from '@/lib/media-src'

// Renders the CMS-neutral article blocks (P03) as plain semantic HTML: no
// HTML from the CMS is injected, so editors cannot add scripts or styles.

function Inline({ parts }: { parts: ArticleInline[] }) {
  return (
    <>
      {parts.map((part, index) => {
        if (part.kind === 'break') return <br key={index} />
        let node: ReactNode = part.text
        if (part.bold) node = <strong>{node}</strong>
        if (part.italic) node = <em>{node}</em>
        if (part.underline) node = <u>{node}</u>
        if (part.href) {
          node = part.external
            ? <a href={part.href} target="_blank" rel="noopener noreferrer">{node}</a>
            : <a href={part.href}>{node}</a>
        }
        return <span key={index}>{node}</span>
      })}
    </>
  )
}

export function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="article-prose">
      {blocks.map((block, index) => {
        switch (block.kind) {
          case 'paragraph':
            return <p key={index}><Inline parts={block.content} /></p>
          case 'heading':
            return block.level === 2 ? <h2 key={index}><Inline parts={block.content} /></h2> : <h3 key={index}><Inline parts={block.content} /></h3>
          case 'quote':
            return <blockquote key={index}><p><Inline parts={block.content} /></p></blockquote>
          case 'list': {
            const items = block.items.map((item, itemIndex) => <li key={itemIndex}><Inline parts={item} /></li>)
            return block.ordered ? <ol key={index}>{items}</ol> : <ul key={index}>{items}</ul>
          }
          case 'image':
            return (
              <figure key={index} className="article-figure">
                <Image src={block.src} alt={block.alt} width={block.width} height={block.height} sizes="(min-width: 48rem) 42rem, 100vw" unoptimized={skipImageOptimization(block.src)} />
              </figure>
            )
          case 'rule':
            return <hr key={index} />
          default:
            return null
        }
      })}
    </div>
  )
}
