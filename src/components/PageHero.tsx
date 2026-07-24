export default function PageHero({ title }: { title: string }) {
  return (
    <section className="pagehero">
      <img src="/img/landingpage/herosecion.png" alt={`تصویر سربرگ ${title}`} />
      <div>
        <h1>{title}</h1>
        <p>
          صفحه اصلی / <span>{title}</span>
        </p>
      </div>
    </section>
  );
}
