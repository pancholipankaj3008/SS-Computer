export default function SectionHead({ title, text, action }) {
  return (
    <div className="x-head">
      <div>
        <h2 className="x-h2">{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action}
    </div>
  );
}