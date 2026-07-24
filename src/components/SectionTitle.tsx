export default function SectionTitle({
  top,
  title,
  text,
}: {
  top: string;
  title: string;
  text: string;
}) {
  return (
    <div className="title">
      <em>{top}</em>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
