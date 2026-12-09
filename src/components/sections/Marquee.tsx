const words = ["Build Cloud-Native", "Scale With Spring Boot", "Secure With JWT", "Containerise Everything", "Ship With AI"];

export function Marquee() {
  return (
    <section aria-label="Principles" className="marquee" data-room="emerald">
      <div className="marquee__track">
        {[...words, ...words].map((w, i) => (
          <span key={i} className="marquee__item display" aria-hidden={i >= words.length}>{w}</span>
        ))}
      </div>
    </section>
  );
}
