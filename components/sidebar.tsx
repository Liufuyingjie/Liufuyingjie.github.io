import Link from "next/link";
import Image from "next/image";
import Icon from "./icons";
import { site } from "../data/site";
import { getAllPapers, getTags } from "../data/papers";

export default function Sidebar() {
  const papers = getAllPapers();
  const tags = getTags();
  return <aside className="blog-sidebar" aria-label="博客信息">
    <section className="sidebar-section sidebar-profile" aria-label="关于我">
      <div className="profile-heading">
        <Link href="/about/" className="avatar-link">
          <Image src="/images/avatar.webp" width={76} height={76} alt="YingJie 的 GitHub 头像" className="avatar"/>
          <h2>{site.name}</h2>
        </Link>
        <a href={site.githubUrl} className="sidebar-github" target="_blank" rel="noreferrer" aria-label="GitHub"><Icon name="github"/></a>
      </div>
      <p>计算机专业研究生<br/>计算机视觉 · 图像检索</p>
      <div className="sidebar-stats">
        <Link href="/archives/"><strong>{papers.length}</strong><span>篇记录</span></Link>
        <Link href="/tags/"><strong>{tags.length}</strong><span>个主题</span></Link>
        <Link href="/archives/?kind=journal"><strong>{papers.filter(p => p.kind === "journal").length}</strong><span>篇随记</span></Link>
      </div>
    </section>
    {tags.length > 0 && <section className="sidebar-section">
      <h2><Icon name="tag" width="18" height="18"/>主题标签<Link href="/tags/" aria-label="查看全部标签"><Icon name="arrow" width="17" height="17"/></Link></h2>
      <div className="tag-cloud">{tags.map(tag => <Link className="tag" href={`/tags/?tag=${encodeURIComponent(tag.name)}`} key={tag.name}>{tag.name}<span>{tag.count}</span></Link>)}</div>
    </section>}
    <section className="sidebar-section">
      <h2><Icon name="book" width="18" height="18"/>阅读方向</h2>
      <ul className="focus-list"><li>细粒度图像检索</li><li>Vision Foundation Models</li><li>Patch 与局部表征</li></ul>
    </section>
    <section className="sidebar-section sidebar-note">
      <h2>这个小站</h2>
      <p>论文里的问题、方法与证据，<br/>以及还没想明白的研究日常。</p>
      <Link href="/new/" className="sidebar-write"><Icon name="pen" width="16" height="16"/>记下一个新想法<Icon name="arrow" width="16" height="16"/></Link>
      <p>把阅读过的论文，整理成自己的研究理解。</p>
      <Link className="text-link" href="/about/">关于这本笔记 →</Link>
    </section>
  </aside>;
}
